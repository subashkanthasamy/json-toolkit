import { describe, it, expect } from 'vitest';
import { convert } from '../convert';
import { toYaml } from '../toYaml';
import { toTypescript } from '../toTypescript';
import { tryParse, JsonValue } from '../../../core/json';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('bad fixture');
  return r.value;
}

describe('toYaml', () => {
  it('emits nested mappings and sequences', () => {
    const yaml = toYaml(ast('{"name":"Ada","tags":["dev","admin"],"addr":{"city":"London"}}'));
    expect(yaml).toBe(
      'name: Ada\n' +
      'tags:\n' +
      '  - dev\n' +
      '  - admin\n' +
      'addr:\n' +
      '  city: London\n',
    );
  });

  it('emits arrays of objects with dash alignment', () => {
    const yaml = toYaml(ast('[{"a":1,"b":2},{"a":3}]'));
    expect(yaml).toBe('- a: 1\n  b: 2\n- a: 3\n');
  });

  it('quotes ambiguous scalars', () => {
    expect(toYaml(ast('{"v":"true"}'))).toBe('v: "true"\n');
  });
});

describe('toTypescript', () => {
  it('generates an interface with inferred field types', () => {
    expect(toTypescript(ast('{"id":1,"name":"x","ok":true,"tags":["a"]}'))).toBe(
      'export interface Root {\n  id: number;\n  name: string;\n  ok: boolean;\n  tags: string[];\n}',
    );
  });

  it('uses a type alias for non-object roots', () => {
    expect(toTypescript(ast('[1,2,3]'))).toBe('export type Root = number[];');
  });
});

describe('convert: JSON → CSV', () => {
  it('builds rows with a header from an array of objects', () => {
    const r = convert('json-csv', '[{"a":1,"b":"x"},{"a":2,"b":"y"}]');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.output).toBe('a,b\n1,x\n2,y');
  });

  it('escapes cells containing commas and quotes', () => {
    const r = convert('json-csv', '[{"a":"x,y","b":"he said \\"hi\\""}]');
    if (r.ok) expect(r.output).toBe('a,b\n"x,y","he said ""hi"""');
  });

  it('errors when the JSON is not an array of objects', () => {
    expect(convert('json-csv', '{"a":1}').ok).toBe(false);
  });
});

describe('convert: JSON → XML', () => {
  it('wraps in a single root and nests elements', () => {
    const r = convert('json-xml', '{"a":1,"b":{"c":"x"}}');
    if (r.ok) {
      expect(r.output).toContain('<root>');
      expect(r.output).toContain('<a>1</a>');
      expect(r.output).toContain('<b>');
      expect(r.output).toContain('<c>x</c>');
    }
  });
});

describe('convert: CSV → JSON', () => {
  it('parses headers and coerces primitives', () => {
    const r = convert('csv-json', 'a,b\n1,x\n2,y');
    if (r.ok) {
      expect(JSON.parse(r.output)).toEqual([
        { a: 1, b: 'x' },
        { a: 2, b: 'y' },
      ]);
    }
  });
});

describe('convert: XML → JSON', () => {
  it('converts elements and repeated tags to arrays', () => {
    const r = convert('xml-json', '<root><item>1</item><item>2</item></root>');
    if (r.ok) {
      expect(JSON.parse(r.output)).toEqual({ root: { item: ['1', '2'] } });
    }
  });

  it('reports invalid XML', () => {
    expect(convert('xml-json', '<root><unclosed></root>').ok).toBe(false);
  });
});

describe('convert: invalid JSON', () => {
  it('returns a positioned error message', () => {
    const r = convert('json-yaml', '{"a":1,}');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Invalid JSON — line 1, col 8/);
  });
});
