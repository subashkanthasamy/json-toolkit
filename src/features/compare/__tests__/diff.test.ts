import { describe, it, expect } from 'vitest';
import { diffJson, summarize, DiffOptions } from '../diff';
import { tryParse, JsonValue } from '../../../core/json';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('bad fixture');
  return r.value;
}
const ordered: DiffOptions = { ignoreOrder: false };

describe('diffJson', () => {
  it('finds no differences for equal documents', () => {
    expect(diffJson(ast('{"a":1,"b":[1,2]}'), ast('{"a":1,"b":[1,2]}'), ordered)).toEqual([]);
  });

  it('detects a changed scalar with both values', () => {
    const d = diffJson(ast('{"a":1}'), ast('{"a":2}'), ordered);
    expect(d).toEqual([{ path: '$.a', type: 'changed', left: '1', right: '2' }]);
  });

  it('detects added and removed keys', () => {
    const d = diffJson(ast('{"a":1,"old":true}'), ast('{"a":1,"new":false}'), ordered);
    expect(d).toContainEqual({ path: '$.old', type: 'removed', left: 'true' });
    expect(d).toContainEqual({ path: '$.new', type: 'added', right: 'false' });
  });

  it('flags a type change', () => {
    const d = diffJson(ast('{"a":1}'), ast('{"a":"1"}'), ordered);
    expect(d).toEqual([{ path: '$.a', type: 'changed', left: '1', right: '"1"' }]);
  });

  it('compares arrays positionally by default', () => {
    const d = diffJson(ast('[1,2,3]'), ast('[1,9,3]'), ordered);
    expect(d).toEqual([{ path: '$[1]', type: 'changed', left: '2', right: '9' }]);
  });

  it('ignores array order when requested', () => {
    expect(diffJson(ast('[1,2,3]'), ast('[3,2,1]'), { ignoreOrder: true })).toEqual([]);
    expect(diffJson(ast('[1,2,3]'), ast('[3,2,1]'), ordered).length).toBeGreaterThan(0);
  });

  it('reports array adds/removes when ignoring order', () => {
    const d = diffJson(ast('[1,2]'), ast('[2,3]'), { ignoreOrder: true });
    expect(d).toContainEqual({ path: '$[*]', type: 'removed', left: '1' });
    expect(d).toContainEqual({ path: '$[*]', type: 'added', right: '3' });
  });
});

describe('summarize', () => {
  it('counts by type', () => {
    const d = diffJson(ast('{"a":1,"b":2,"c":3}'), ast('{"a":9,"c":3,"d":4}'), ordered);
    expect(summarize(d)).toEqual({ added: 1, removed: 1, changed: 1 });
  });
});
