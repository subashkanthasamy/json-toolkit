import { describe, it, expect } from 'vitest';
import { tryParse, JsonValue } from '../../../core/json';
import {
  buildPath, countNodes, valuePreview, subtreeMatches, collectContainerPaths,
} from '../treeUtils';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('test fixture must be valid JSON');
  return r.value;
}

describe('buildPath', () => {
  it('uses dot notation for identifier keys and brackets for indices', () => {
    expect(buildPath(['users', 0, 'name'])).toBe('$.users[0].name');
  });

  it('quotes keys that are not identifiers', () => {
    expect(buildPath(['a-b', 'c d'])).toBe('$["a-b"]["c d"]');
  });

  it('returns $ for the root', () => {
    expect(buildPath([])).toBe('$');
  });
});

describe('countNodes', () => {
  it('counts containers and primitives', () => {
    // object(1) + a:number(1) + b:array(1) + 2 items(2) = 5
    expect(countNodes(ast('{"a":1,"b":[2,3]}'))).toBe(5);
  });
});

describe('valuePreview', () => {
  it('summarizes containers with counts', () => {
    expect(valuePreview(ast('[1,2,3]'))).toBe('[…] 3 items');
    expect(valuePreview(ast('{"a":1}'))).toBe('{…} 1 key');
  });

  it('renders primitives', () => {
    expect(valuePreview(ast('"hi"'))).toBe('"hi"');
    expect(valuePreview(ast('true'))).toBe('true');
    expect(valuePreview(ast('null'))).toBe('null');
  });
});

describe('subtreeMatches', () => {
  const tree = ast('{"name":"Ada","age":36,"tags":["dev"]}');

  it('matches on a key', () => {
    expect(subtreeMatches(tree, null, 'age')).toBe(true);
  });

  it('matches on a nested value', () => {
    expect(subtreeMatches(tree, null, 'dev')).toBe(true);
  });

  it('returns false when nothing matches', () => {
    expect(subtreeMatches(tree, null, 'zzz')).toBe(false);
  });

  it('matches everything for an empty query', () => {
    expect(subtreeMatches(tree, null, '')).toBe(true);
  });
});

describe('collectContainerPaths', () => {
  it('returns a path for every container, root first', () => {
    expect(collectContainerPaths(ast('{"a":{"b":1},"c":[2]}'))).toEqual([
      '$', '$.a', '$.c',
    ]);
  });
});
