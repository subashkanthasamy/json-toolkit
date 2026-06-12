import { describe, it, expect } from 'vitest';
import { computeStats, byteLength, formatBytes } from '../stats';
import { tryParse, JsonValue } from '../index';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('bad fixture');
  return r.value;
}

describe('computeStats', () => {
  it('counts objects, arrays, keys and depth', () => {
    // { a: { b: 1 }, c: [ {d:2}, 3 ] }
    const s = computeStats(ast('{"a":{"b":1},"c":[{"d":2},3]}'));
    expect(s.objects).toBe(3);  // root, a, the {d:2}
    expect(s.arrays).toBe(1);   // c
    expect(s.keys).toBe(4);     // a, b, c, d
    expect(s.depth).toBe(4);    // root(1) > c(2) > {d}(3) > 2(4)
  });

  it('treats a primitive root as depth 1', () => {
    expect(computeStats(ast('42')).depth).toBe(1);
    expect(computeStats(ast('42')).objects).toBe(0);
  });
});

describe('byteLength / formatBytes', () => {
  it('counts UTF-8 bytes', () => {
    expect(byteLength('abc')).toBe(3);
    expect(byteLength('é')).toBe(2);
  });
  it('formats human-readable sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
  });
});
