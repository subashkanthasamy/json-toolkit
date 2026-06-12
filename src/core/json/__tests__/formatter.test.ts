import { describe, it, expect } from 'vitest';
import { prettyPrint, minify } from '../formatter';
import { JsonSyntaxError } from '../types';

describe('prettyPrint', () => {
  it('pretty-prints with 2-space indent by default', () => {
    expect(prettyPrint('{"a":1,"b":[2,3]}')).toBe(
      '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}',
    );
  });

  it('renders empty object and array compactly', () => {
    expect(prettyPrint('{"a":{},"b":[]}')).toBe('{\n  "a": {},\n  "b": []\n}');
  });

  it('supports a custom indent width', () => {
    expect(prettyPrint('{"a":1}', { indent: 4 })).toBe('{\n    "a": 1\n}');
  });

  it('supports tab indentation', () => {
    expect(prettyPrint('{"a":[1]}', { indent: '\t' })).toBe('{\n\t"a": [\n\t\t1\n\t]\n}');
  });

  it('supports CRLF line endings', () => {
    expect(prettyPrint('{"a":1,"b":2}', { newline: '\r\n' })).toBe(
      '{\r\n  "a": 1,\r\n  "b": 2\r\n}',
    );
  });

  it('combines tab indent and CRLF', () => {
    expect(prettyPrint('{"a":1}', { indent: '\t', newline: '\r\n' })).toBe(
      '{\r\n\t"a": 1\r\n}',
    );
  });

  it('preserves number formatting and escapes strings', () => {
    expect(prettyPrint('{"n":1e3,"s":"a\\"b"}')).toBe('{\n  "n": 1e3,\n  "s": "a\\"b"\n}');
  });

  it('throws JsonSyntaxError on invalid input', () => {
    expect(() => prettyPrint('{bad}')).toThrow(JsonSyntaxError);
  });
});

describe('minify', () => {
  it('removes all insignificant whitespace', () => {
    expect(minify('{\n  "a": 1,\n  "b": [2, 3]\n}')).toBe('{"a":1,"b":[2,3]}');
  });

  it('is idempotent with prettyPrint (round-trip)', () => {
    const src = '{"x":[1,{"y":true,"z":null}],"w":"hi"}';
    expect(minify(prettyPrint(src))).toBe(src);
  });

  it('throws JsonSyntaxError on invalid input', () => {
    expect(() => minify('[1,2,')).toThrow(JsonSyntaxError);
  });
});
