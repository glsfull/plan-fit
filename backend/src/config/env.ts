/**
 * Centralised, validated access to environment variables.
 *
 * Secrets are never hard-coded: in production they come from GitHub Secrets
 * (see .github/workflows/deploy.yml), locally from `.env` (see .env.example).
 */

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  databaseUrl: string;
  redisUrl: string;
  /** Lemana PRO Marketplace API credentials (Client Credentials Flow). */
  lemana: {
    tokenUrl: string;
    clientId?: string;
    clientSecret?: string;
  };
}

function readNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Environment variable ${name} must be a positive integer, got "${raw}"`);
  }
  return parsed;
}

function readEnum<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  if (!(allowed as readonly string[]).includes(raw)) {
    throw new Error(`Environment variable ${name} must be one of ${allowed.join(', ')}, got "${raw}"`);
  }
  return raw as T;
}

export function loadConfig(): AppConfig {
  return {
    nodeEnv: readEnum('NODE_ENV', ['development', 'test', 'production'] as const, 'development'),
    port: readNumber('PORT', 3001),
    databaseUrl: process.env.DATABASE_URL ?? 'postgresql://planfit:planfit@localhost:5432/planfit',
    redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
    lemana: {
      tokenUrl:
        process.env.LEMANA_TOKEN_URL ??
        'https://partners.auth.lemanapro.ru/realms/partner/protocol/openid-connect/token',
      clientId: process.env.LEMANA_CLIENT_ID,
      clientSecret: process.env.LEMANA_CLIENT_SECRET,
    },
  };
}
