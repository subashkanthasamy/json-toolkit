import { describe, it, expect } from 'vitest';
import { validate } from '../validator';

describe('validate', () => {
  it('accepts a valid object', () => {
    expect(validate('{"a":1}')).toEqual({ valid: true });
  });

  it('accepts nested structures, arrays, and all primitives', () => {
    const json = '{"a":[1,-2,3.5,1e3,true,false,null,"x"],"b":{"c":"\\u0041"}}';
    expect(validate(json)).toEqual({ valid: true });
  });

  it('reports a trailing comma with position', () => {
    const result = validate('{"a":1,}');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.position.line).toBe(1);
      expect(result.error.position.column).toBe(8); // the '}'
      expect(result.error.message).toMatch(/string/);
    }
  });

  it('reports an unclosed brace at end of input', () => {
    const result = validate('{"a":1');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.message).toMatch(/',' or '}'/);
    }
  });

  it('reports line/column on a multi-line error', () => {
    const result = validate('{\n  "a": 1\n  "b": 2\n}');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.position.line).toBe(3);
      expect(result.error.position.column).toBe(3); // the '"b"'
    }
  });

  it('reports an unterminated string', () => {
    const result = validate('{"a":"oops}');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error.message).toMatch(/Unterminated string/);
  });

  it('rejects a trailing token after a complete value', () => {
    const result = validate('{} 5');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.message).toMatch(/after JSON value/);
      expect(result.error.position.column).toBe(4); // the '5'
    }
  });

  it('rejects unexpected trailing characters', () => {
    const result = validate('{} junk');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error.message).toMatch(/Unexpected character/);
  });
});
