import { describe, it, expect } from 'vitest';
import { toJsonSchema } from '../toJsonSchema';
import { fromYaml, parseYaml } from '../fromYaml';
import { tryParse, JsonValue } from '../../../core/json';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('bad fixture');
  return r.value;
}

describe('toJsonSchema', () => {
  it('generates draft-07 schema with types and required', () => {
    const schema = JSON.parse(toJsonSchema(ast('{"id":1,"name":"x","ratio":1.5,"ok":true,"tags":["a"]}')));
    expect(schema.$schema).toBe('http://json-schema.org/draft-07/schema#');
    expect(schema.type).toBe('object');
    expect(schema.properties.id.type).toBe('integer');
    expect(schema.properties.ratio.type).toBe('number');
    expect(schema.properties.name.type).toBe('string');
    expect(schema.properties.ok.type).toBe('boolean');
    expect(schema.properties.tags).toEqual({ type: 'array', items: { type: 'string' } });
    expect(schema.required).toEqual(['id', 'name', 'ratio', 'ok', 'tags']);
  });
});

describe('parseYaml / fromYaml', () => {
  it('parses block mappings and nesting', () => {
    expect(parseYaml('name: Ada\nage: 36\naddr:\n  city: London')).toEqual({
      name: 'Ada', age: 36, addr: { city: 'London' },
    });
  });

  it('parses block sequences and arrays of maps', () => {
    expect(parseYaml('items:\n  - a\n  - b\nusers:\n  - id: 1\n    name: x\n  - id: 2')).toEqual({
      items: ['a', 'b'],
      users: [{ id: 1, name: 'x' }, { id: 2 }],
    });
  });

  it('handles scalars: bool, null, number, quoted', () => {
    expect(parseYaml('a: true\nb: null\nc: 3.14\nd: "qu: ted"\ne: ~')).toEqual({
      a: true, b: null, c: 3.14, d: 'qu: ted', e: null,
    });
  });

  it('handles inline flow collections', () => {
    expect(parseYaml('nums: [1, 2, 3]\nobj: {x: 1, y: two}')).toEqual({
      nums: [1, 2, 3], obj: { x: 1, y: 'two' },
    });
  });

  it('ignores comments and document markers', () => {
    expect(parseYaml('---\n# a comment\nk: v  # inline')).toEqual({ k: 'v' });
  });

  it('fromYaml returns pretty JSON text', () => {
    expect(fromYaml('a: 1')).toBe('{\n  "a": 1\n}');
  });
});
