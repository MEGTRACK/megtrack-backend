import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface AdminTokenPayload {
  sub: string;
  exp: number;
}

const TOKEN_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function getSecret(): string {
  return process.env.ADMIN_JWT_SECRET || 'megtrack-dev-admin-secret-change-me';
}

export function signAdminToken(username: string): string {
  const payload: AdminTokenPayload = {
    sub: username,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', getSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new UnauthorizedException('Invalid admin token');
  }

  const [encoded, sig] = parts;
  const expectedSig = createHmac('sha256', getSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    throw new UnauthorizedException('Invalid admin token');
  }

  let payload: AdminTokenPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as AdminTokenPayload;
  } catch {
    throw new UnauthorizedException('Invalid admin token');
  }

  if (!payload.sub || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new UnauthorizedException('Admin session expired');
  }

  return payload;
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers?: Record<string, string | string[] | undefined>;
      admin?: AdminTokenPayload;
    }>();
    const authHeader = request.headers?.authorization;
    const headerValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;

    if (!headerValue || !headerValue.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing admin authorization token');
    }

    const token = headerValue.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException('Missing admin authorization token');
    }

    request.admin = verifyAdminToken(token);
    return true;
  }
}
