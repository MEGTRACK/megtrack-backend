import * as XLSX from 'xlsx';

export interface ParsedZone {
  name: string;
  group: string;
  states: string[];
}

export interface ParsedRate {
  zoneName: string;
  zoneGroup: string;
  slabLabel: string;
  weightFrom: number;
  weightTo: number | null;
  pricePerKg: number;
  unit: string;
}

export interface ParsedSheet {
  title: string;
  companyName: string;
  address: string;
  transitTime: string;
  currency: string;
  zones: ParsedZone[];
  rates: ParsedRate[];
}

/** Parse a slab label like "0.5", "6 KGS", "21-30 KGS", "Above 100 plus" → numeric bounds */
function parseSlab(label: string): { from: number; to: number | null } | null {
  const s = label.trim().toUpperCase();
  if (!s) return null;

  // "ABOVE 5 KG" is a section marker only — skip
  if (s === 'ABOVE 5 KG') return null;

  // Single value: "0.5", "1", "1.5" ... "20"
  const single = s.match(/^(\d+(?:\.\d+)?)$/);
  if (single) {
    const v = parseFloat(single[1]);
    return { from: v, to: v };
  }

  // "6 KGS", "7 KGS"
  const kg = s.match(/^(\d+(?:\.\d+)?)\s*KGS?$/);
  if (kg) {
    const v = parseFloat(kg[1]);
    return { from: v, to: v };
  }

  // "21-30 KGS", "51-70 ABOVE", "71 to 100 kg"
  const range = s.match(/^(\d+(?:\.\d+)?)\s*[-TO]+\s*(\d+(?:\.\d+)?)/);
  if (range) {
    return { from: parseFloat(range[1]), to: parseFloat(range[2]) };
  }

  // "Above 100 plus"
  const above = s.match(/^ABOVE\s*(\d+(?:\.\d+)?)/);
  if (above) {
    return { from: parseFloat(above[1]), to: null };
  }

  return null;
}

export function parseRateSheet(buffer: Buffer): ParsedSheet {
  const wb = XLSX.read(buffer, { type: 'buffer' });

  // Prefer sheet named "RATES"
  const sheetName =
    wb.SheetNames.find((n) => /RATES?/i.test(n)) ?? wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows: any[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    blankrows: false,
    defval: null,
  });

  // ---- 1. Locate the WEIGHT row (contains "WEIGHT") ----
  let weightRowIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] ?? [];
    for (const cell of row) {
      if (typeof cell === 'string' && /WEIGHT\s*\(?IN\s*KGS/i.test(cell)) {
        weightRowIdx = i;
        break;
      }
    }
    if (weightRowIdx >= 0) break;
  }

  if (weightRowIdx < 0) {
    throw new Error(
      'Could not locate the WEIGHT row. Make sure the sheet matches the MEGTRACK template.',
    );
  }

  const weightRow = (rows[weightRowIdx] ?? []).map((c) =>
    String(c ?? '').toUpperCase(),
  );

  // All columns that contain "WEIGHT"
  const weightCols: number[] = [];
  weightRow.forEach((c, idx) => {
    if (c.includes('WEIGHT')) weightCols.push(idx);
  });

  if (weightCols.length < 2) {
    throw new Error(
      `Could not locate WEIGHT columns (expected 2 blocks, found ${weightCols.length}).`,
    );
  }

  // ---- 2. Locate the state row (contains "·" or origin states) ----
  let originStates: string[] = [];
  let restStates: string[] = [];
  for (let i = 0; i < weightRowIdx; i++) {
    const line = (rows[i] ?? []).filter(Boolean).map(String).join(' ').trim();
    if (!line) continue;
    if (
      /PB|HR|RJ|GJ|BOM|UP/i.test(line) &&
      (line.includes('·') || line.includes('.'))
    ) {
      const parts = line
        .split('·')
        .map((p) => p.trim().toUpperCase())
        .filter(Boolean);
      if (originStates.length === 0 && parts.length) originStates = parts;
      else if (parts.length) restStates = parts;
    }
  }

  if (originStates.length === 0) {
    originStates = ['PB', 'HR', 'RJ', 'GJ', 'BOM', 'UP'];
  }
  // The "Rest of India" block header in your sheet is just text "Rest of India"
  if (restStates.length === 0) {
    // fill from the row directly above weightRow
    for (let i = 0; i < weightRowIdx; i++) {
      const r = rows[i] ?? [];
      for (const cell of r) {
        if (typeof cell === 'string' && /rest of india/i.test(cell)) {
          restStates = ['REST OF INDIA'];
          break;
        }
      }
    }
  }
  if (restStates.length === 0) restStates = ['REST OF INDIA'];

  // ---- 3. For each WEIGHT column, determine zone 1 & 2 columns ----
  // In the sheet: WEIGHT col, then ZONE1 col (=+1), ZONE 2 col (=+2)
  const blocks = weightCols.map((wCol, idx) => ({
    weightCol: wCol,
    zone1Col: wCol + 1,
    zone2Col: wCol + 2,
    group: idx === 0 ? 'ORIGIN' : 'REST_OF_INDIA',
    states: idx === 0 ? originStates : restStates,
  }));

  // ---- 4. Build zone descriptors ----
  const zones: ParsedZone[] = [];
  const seen = new Set<string>();
  for (const b of blocks) {
    const suffix = b.group === 'REST_OF_INDIA' ? ' (REST)' : '';
    for (const name of [`ZONE 1${suffix}`, `ZONE 2${suffix}`]) {
      if (!seen.has(name)) {
        seen.add(name);
        zones.push({ name, group: b.group, states: b.states });
      }
    }
  }

  // ---- 5. Parse rate rows (everything after weightRowIdx, skipping SERVICE row) ----
  const rates: ParsedRate[] = [];
  for (let r = weightRowIdx + 1; r < rows.length; r++) {
    const row = rows[r] ?? [];
    for (const b of blocks) {
      const labelRaw = row[b.weightCol];
      if (labelRaw === null || labelRaw === undefined) continue;
      const label = String(labelRaw).trim();
      if (!label) continue;
      // Skip header noise
      if (/SERVICE|WEIGHT|ZONE/i.test(label)) continue;

      const slab = parseSlab(label);
      if (!slab) continue;

      const p1raw = row[b.zone1Col];
      const p2raw = row[b.zone2Col];
      const p1 =
        typeof p1raw === 'number'
          ? p1raw
          : parseFloat(String(p1raw ?? '').replace(/[^\d.\-]/g, ''));
      const p2 =
        typeof p2raw === 'number'
          ? p2raw
          : parseFloat(String(p2raw ?? '').replace(/[^\d.\-]/g, ''));

      const suffix = b.group === 'REST_OF_INDIA' ? ' (REST)' : '';

      if (!isNaN(p1)) {
        rates.push({
          zoneName: `ZONE 1${suffix}`,
          zoneGroup: b.group,
          slabLabel: label,
          weightFrom: slab.from,
          weightTo: slab.to,
          pricePerKg: +p1.toFixed(2),
          unit: 'AUD/kg',
        });
      }
      if (!isNaN(p2)) {
        rates.push({
          zoneName: `ZONE 2${suffix}`,
          zoneGroup: b.group,
          slabLabel: label,
          weightFrom: slab.from,
          weightTo: slab.to,
          pricePerKg: +p2.toFixed(2),
          unit: 'AUD/kg',
        });
      }
    }
  }

  if (!rates.length) {
    throw new Error(
      'No rates parsed. Check that the file matches the MEGTRACK RATES template.',
    );
  }

  // ---- 6. Metadata ----
  let title = 'MEGTRACK FREIGHT FORWARDER';
  let companyName = 'MEGTRACK FREIGHT FORWARDER';
  for (let i = 0; i < weightRowIdx; i++) {
    const line = (rows[i] ?? []).filter(Boolean).map(String).join(' ').trim();
    if (/MEGTRACK/i.test(line)) {
      title = line;
      companyName = line;
      break;
    }
  }

  return {
    title,
    companyName,
    address: '',
    transitTime: '10 – 12 Business Days',
    currency: 'AUD',
    zones,
    rates,
  };
}
