import { base64UrlDecode } from './encoding';

export interface DecodedJwt {
  ok: true;
  header: unknown;
  payload: unknown;
  signature: string;
}
export interface JwtError {
  ok: false;
  error: string;
}
export type JwtResult = DecodedJwt | JwtError;

/** Decodes a JWT's header and payload. Does NOT verify the signature (offline). */
export function decodeJwt(token: string): JwtResult {
  const trimmed = token.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'A JWT must have 3 dot-separated parts (header.payload.signature)' };
  }
  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return { ok: true, header, payload, signature: parts[2] };
  } catch {
    return { ok: false, error: 'Failed to decode JWT — header/payload is not valid base64url JSON' };
  }
}

/** Human-readable note for a standard epoch-seconds claim, or null if absent/invalid. */
export function describeClaimTime(payload: unknown, claim: 'exp' | 'iat' | 'nbf', nowMs: number): string | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const value = (payload as Record<string, unknown>)[claim];
  if (typeof value !== 'number') return null;
  const date = new Date(value * 1000).toISOString();
  if (claim === 'exp') {
    return value * 1000 < nowMs ? `${date} (expired)` : `${date} (valid)`;
  }
  if (claim === 'nbf') {
    return value * 1000 > nowMs ? `${date} (not yet valid)` : `${date} (active)`;
  }
  return date;
}
