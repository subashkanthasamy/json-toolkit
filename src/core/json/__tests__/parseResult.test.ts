import { describe, it, expect } from 'vitest';
import { tryParse } from '../parseResult';
import { stringifyValue } from '../formatter';
import { prettyPrint } from '../formatter';

describe('tryParse', () => {
  it('returns the AST on valid input', () => {
    const r = tryParse('{"a":[1,2]}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.kind).toBe('object');
    }
  });

  it('returns a positioned error on invalid input', () => {
    const r = tryParse('{"a":1,}');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.position.line).toBe(1);
      expect(r.error.position.column).toBe(8);
    }
  });
});

describe('stringifyValue', () => {
  it('round-trips with tryParse and matches prettyPrint', () => {
    const src = '{"x":[1,{"y":true}],"z":null}';
    const r = tryParse(src);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(stringifyValue(r.value)).toBe(prettyPrint(src));
    }
  });

  it('serializes a node with a custom indent', () => {
    const r = tryParse('{"a":1}');
    if (r.ok) expect(stringifyValue(r.value, { indent: 4 })).toBe('{\n    "a": 1\n}');
  });
});
