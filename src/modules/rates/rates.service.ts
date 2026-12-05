import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RateSheet, RateSheetDocument } from './schemas/rate-sheet.schema.js';
import { parseRateSheet } from './rate-sheet.parser.js';

@Injectable()
export class RatesService {
  constructor(
    @InjectModel(RateSheet.name)
    private readonly rateSheetModel: Model<RateSheetDocument>,
  ) {}

  async uploadAndReplace(buffer: Buffer) {
    const parsed = parseRateSheet(buffer);

    // Delete ALL existing sheets (replaces old rates)
    await this.rateSheetModel.deleteMany({});

    const created = await this.rateSheetModel.create({
      title: parsed.title,
      companyName: parsed.companyName,
      address: parsed.address,
      transitTime: parsed.transitTime,
      currency: parsed.currency,
      zones: parsed.zones,
      rates: parsed.rates,
      isActive: true,
    });

    return {
      success: true,
      message: 'Rate sheet replaced successfully',
      summary: {
        zones: parsed.zones.length,
        rates: parsed.rates.length,
        rateSheetId: created._id.toString(),
      },
    };
  }

  async getActive() {
    const doc = await this.rateSheetModel
      .findOne({ isActive: true })
      .sort({ uploadedAt: -1 })
      .lean();
    if (!doc) throw new NotFoundException('No active rate sheet found');
    return { success: true, rateSheet: doc };
  }

  async clearAll() {
    const res = await this.rateSheetModel.deleteMany({});
    return { success: true, deleted: res.deletedCount ?? 0 };
  }

  async calculate(weight: number, state: string) {
    if (!weight || weight <= 0) {
      throw new BadRequestException('Valid weight is required');
    }

    const sheet = await this.rateSheetModel
      .findOne({ isActive: true })
      .sort({ uploadedAt: -1 })
      .lean();
    if (!sheet) throw new NotFoundException('No rate sheet available.');

    const normalized = (state || '').toUpperCase().trim();
    const originStates = sheet.zones.find((z) => z.group === 'ORIGIN')?.states ?? [];
    const isOrigin = originStates.some((s) => normalized.includes(s));
    const targetGroup = isOrigin ? 'ORIGIN' : 'REST_OF_INDIA';
    const targetZone = 'ZONE 1'; // default zone; ZONE 2 if you have a postal map

    const candidates = sheet.rates
      .filter((r) => r.zoneGroup === targetGroup && r.zoneName.startsWith(targetZone))
      .sort((a, b) => a.weightFrom - b.weightFrom);

    const matched = candidates.find((r) => {
      if (r.weightTo === null || r.weightTo === undefined) return weight >= r.weightFrom;
      return weight >= r.weightFrom && weight <= r.weightTo;
    });

    if (!matched) {
      throw new BadRequestException('No rate found for this weight.');
    }

    return {
      success: true,
      data: {
        weight,
        state: normalized,
        zone: matched.zoneName,
        slabLabel: matched.slabLabel,
        pricePerKg: matched.pricePerKg,
        totalPrice: +(weight * matched.pricePerKg).toFixed(2),
        currency: sheet.currency || 'AUD',
        transitTime: sheet.transitTime || '10 – 12 Business Days',
      },
    };
  }
}