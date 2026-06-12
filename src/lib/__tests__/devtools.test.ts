import { describe, it, expect } from 'vitest';
import { base64Encode, base64Decode, urlEncode, urlDecode } from '../encoding';
import { decodeJwt, describeClaimTime } from '../jwt';
import { epochToDates, dateToEpochSeconds } from '../datetime';
import { generateUuidV4 } from '../uuid';

describe('base64', () => {
  it('round-trips ASCII', () => {
    expect(base64Decode(base64Encode('hello'))).toBe('hello');
  });

  it('round-trips multi-byte UTF-8', () => {
    const s = 'café — 日本語 🎉';
    expect(base64Decode(base64Encode(s))).toBe(s);
  });

  it('encodes a known value', () => {
    expect(base64Encode('hi')).toBe('aGk=');
  });
});

describe('url encoding', () => {
  it('round-trips reserved characters', () => {
    const s = 'a b&c=d/e?f';
    expect(urlDecode(urlEncode(s))).toBe(s);
  });
});

describe('decodeJwt', () => {
  // header {"alg":"HS256","typ":"JWT"} . payload {"sub":"1","name":"Ada","admin":true} . sig
  const TOKEN =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
    'eyJzdWIiOiIxIiwibmFtZSI6IkFkYSIsImFkbWluIjp0cnVlfQ.' +
    'sig';

  it('decodes header and payload', () => {
    const r = decodeJwt(TOKEN);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.header).toEqual({ alg: 'HS256', typ: 'JWT' });
      expect(r.payload).toEqual({ sub: '1', name: 'Ada', admin: true });
      expect(r.signature).toBe('sig');
    }
  });

  it('rejects a token without three parts', () => {
    const r = decodeJwt('abc.def');
    expect(r.ok).toBe(false);
  });

  it('describes exp as expired or valid relative to now', () => {
    const payload = { exp: 1000, nbf: 2000, iat: 500 };
    expect(describeClaimTime(payload, 'exp', 2_000_000)).toMatch(/expired/);
    expect(describeClaimTime(payload, 'exp', 0)).toMatch(/valid/);
    expect(describeClaimTime(payload, 'iat', 0)).toMatch(/1970/);
    expect(describeClaimTime({}, 'exp', 0)).toBeNull();
  });
});

describe('datetime', () => {
  it('converts epoch seconds to ISO', () => {
    const r = epochToDates(0, 'seconds');
    expect(r.ok).toBe(true);
    expect(r.iso).toBe('1970-01-01T00:00:00.000Z');
  });

  it('converts epoch milliseconds to ISO', () => {
    const r = epochToDates(1_000, 'milliseconds');
    expect(r.iso).toBe('1970-01-01T00:00:01.000Z');
  });

  it('parses an ISO date back to epoch seconds', () => {
    const r = dateToEpochSeconds('1970-01-01T00:00:10.000Z');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.seconds).toBe(10);
  });

  it('reports an error for an unparseable date', () => {
    expect(dateToEpochSeconds('not a date').ok).toBe(false);
  });
});

describe('generateUuidV4', () => {
  it('produces a valid v4 UUID', () => {
    expect(generateUuidV4()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('produces distinct values', () => {
    expect(generateUuidV4()).not.toBe(generateUuidV4());
  });
});
