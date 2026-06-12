import { describe, it, expect } from 'vitest';
import { highlightTokens } from '../highlight';

function reconstruct(text: string): string {
  return highlightTokens(text).map((t) => t.value).join('');
}

describe('highlightTokens', () => {
  it('tokenizes object keys, strings, numbers, booleans, null', () => {
    const toks = highlightTokens('{"a":"x","b":1,"c":true,"d":null}');
    const byType = toks.filter((t) => t.type !== 'text');
    expect(byType).toEqual([
      { type: 'punct', value: '{' },
      { type: 'key', value: '"a"' },
      { type: 'punct', value: ':' },
      { type: 'string', value: '"x"' },
      { type: 'punct', value: ',' },
      { type: 'key', value: '"b"' },
      { type: 'punct', value: ':' },
      { type: 'number', value: '1' },
      { type: 'punct', value: ',' },
      { type: 'key', value: '"c"' },
      { type: 'punct', value: ':' },
      { type: 'boolean', value: 'true' },
      { type: 'punct', value: ',' },
      { type: 'key', value: '"d"' },
      { type: 'punct', value: ':' },
      { type: 'null', value: 'null' },
      { type: 'punct', value: '}' },
    ]);
  });

  it('always reconstructs the original text exactly', () => {
    for (const s of ['{"a":1}', '  [1, 2,\n 3]\n', '{"x":"a\\"b"}', '{ unterminated: "oops', '']) {
      expect(reconstruct(s)).toBe(s);
    }
  });

  it('treats a string not followed by colon as a value, not a key', () => {
    const toks = highlightTokens('["a","b"]');
    expect(toks.filter((t) => t.type === 'string').length).toBe(2);
    expect(toks.some((t) => t.type === 'key')).toBe(false);
  });

  it('handles negative and exponent numbers', () => {
    expect(highlightTokens('-1.5e3').filter((t) => t.type === 'number')).toEqual([
      { type: 'number', value: '-1.5e3' },
    ]);
  });

  it('does not throw on a lone minus or partial input', () => {
    expect(() => highlightTokens('-')).not.toThrow();
    expect(reconstruct('-')).toBe('-');
  });
});
