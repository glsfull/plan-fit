import type { AppConfig } from '../../config/env';

/**
 * Minimal client for the Lemana PRO Marketplace API.
 *
 * Only the Client Credentials Flow token exchange is implemented at this stage:
 * per the spec the product endpoints require a signed merchant agreement, so the
 * search methods are added once `LEMANA_CLIENT_ID` / `LEMANA_CLIENT_SECRET` are
 * granted. The token is cached in memory until shortly before it expires.
 */
export interface AccessToken {
  value: string;
  /** Unix epoch milliseconds after which the token must be refreshed. */
  expiresAt: number;
}

/** Refresh this many milliseconds before the real expiry to avoid races. */
const EXPIRY_SKEW_MS = 30_000;

export class LemanaCredentialsMissingError extends Error {
  constructor() {
    super('LEMANA_CLIENT_ID and LEMANA_CLIENT_SECRET are not configured');
    this.name = 'LemanaCredentialsMissingError';
  }
}

export class LemanaClient {
  private cached: AccessToken | null = null;

  constructor(
    private readonly config: AppConfig['lemana'],
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly now: () => number = () => Date.now(),
  ) {}

  isConfigured(): boolean {
    return Boolean(this.config.clientId && this.config.clientSecret);
  }

  async getAccessToken(): Promise<AccessToken> {
    if (!this.isConfigured()) throw new LemanaCredentialsMissingError();

    const cached = this.cached;
    if (cached && cached.expiresAt > this.now()) return cached;

    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.config.clientId as string,
      client_secret: this.config.clientSecret as string,
    });

    const response = await this.fetchImpl(this.config.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      throw new Error(`Lemana token request failed with status ${response.status}`);
    }

    const payload = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!payload.access_token) {
      throw new Error('Lemana token response did not contain access_token');
    }

    const lifetimeMs = (payload.expires_in ?? 60) * 1000;
    this.cached = {
      value: payload.access_token,
      expiresAt: this.now() + Math.max(lifetimeMs - EXPIRY_SKEW_MS, 0),
    };
    return this.cached;
  }
}
