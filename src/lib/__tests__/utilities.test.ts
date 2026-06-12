import { describe, it, expect } from 'vitest';
import { toCamel, toSnake, toKebab, toConstant, toPascal, toTitle } from '../textTransforms';
import { convertBase } from '../numberBase';
import { queryToJson, jsonToQuery } from '../queryString';
import { testRegex } from '../regexTester';
import { generateMock } from '../mockData';
import { hashText } from '../hash';

describe('textTransforms', () => {
  it('converts between cases', () => {
    expect(toCamel('hello world-foo')).toBe('helloWorldFoo');
    expect(toPascal('hello world')).toBe('HelloWorld');
    expect(toSnake('helloWorld')).toBe('hello_world');
    expect(toKebab('Hello World')).toBe('hello-world');
    expect(toConstant('helloWorld')).toBe('HELLO_WORLD');
    expect(toTitle('hello_world')).toBe('Hello World');
  });
});

describe('convertBase', () => {
  it('converts decimal to hex/binary', () => {
    expect(convertBase('255', 10, 16)).toEqual({ ok: true, value: 'ff' });
    expect(convertBase('10', 10, 2)).toEqual({ ok: true, value: '1010' });
    expect(convertBase('ff', 16, 10)).toEqual({ ok: true, value: '255' });
  });
  it('rejects invalid digits', () => {
    expect(convertBase('2', 2, 10).ok).toBe(false);
  });
});

describe('queryString', () => {
  it('parses query to JSON with coercion and repeated keys', () => {
    expect(JSON.parse(queryToJson('a=1&b=true&c=x&c=y'))).toEqual({ a: 1, b: true, c: ['x', 'y'] });
  });
  it('serializes JSON object to query', () => {
    expect(jsonToQuery('{"a":1,"b":["x","y"]}')).toBe('a=1&b=x&b=y');
  });
});

describe('testRegex', () => {
  it('returns all matches with groups', () => {
    const r = testRegex('(\\d)(\\d)', '', 'a12b34');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.matches.map((m) => m.match)).toEqual(['12', '34']);
      expect(r.matches[0].groups).toEqual(['1', '2']);
    }
  });
  it('reports an invalid pattern', () => {
    expect(testRegex('(', '', 'x').ok).toBe(false);
  });
});

describe('generateMock', () => {
  it('produces N records matching the spec shape', () => {
    const out = JSON.parse(generateMock('{"name":"fullName","age":"int","ok":"bool"}', 3));
    expect(Array.isArray(out)).toBe(true);
    expect(out).toHaveLength(3);
    expect(typeof out[0].name).toBe('string');
    expect(typeof out[0].age).toBe('number');
    expect(typeof out[0].ok).toBe('boolean');
  });
  it('returns a single object when count is 1', () => {
    const out = JSON.parse(generateMock('{"id":"uuid"}', 1));
    expect(out.id).toMatch(/^[0-9a-f-]{36}$/i);
  });
});

describe('hashText', () => {
  it.skipIf(!globalThis.crypto?.subtle)('computes SHA-256 of "abc"', async () => {
    expect(await hashText('SHA-256', 'abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
