import { describe, it, expect } from 'vitest';
import { computeFoldRegions, computeHiddenLines } from '../folding';

const NESTED = '{\n  "a": {\n    "b": 1\n  }\n}';
//  0: {
//  1:   "a": {
//  2:     "b": 1
//  3:   }
//  4: }

describe('computeFoldRegions', () => {
  it('returns no regions for empty text', () => {
    expect(computeFoldRegions('')).toEqual([]);
  });

  it('returns no regions for flat single-level text', () => {
    expect(computeFoldRegions('a\nb\nc')).toEqual([]);
  });

  it('detects nested indentation regions', () => {
    expect(computeFoldRegions(NESTED)).toEqual([
      { start: 0, end: 3 },
      { start: 1, end: 2 },
    ]);
  });

  it('ends a region when indentation returns to the header level', () => {
    const text = '{\n  "a": 1\n}\n{\n  "b": 2\n}';
    expect(computeFoldRegions(text)).toEqual([
      { start: 0, end: 1 },
      { start: 3, end: 4 },
    ]);
  });

  it('works with tab indentation', () => {
    const text = '{\n\t"a": [\n\t\t1\n\t]\n}';
    expect(computeFoldRegions(text)).toEqual([
      { start: 0, end: 3 },
      { start: 1, end: 2 },
    ]);
  });
});

describe('computeHiddenLines', () => {
  const regions = computeFoldRegions(NESTED);

  it('hides nothing when nothing is folded', () => {
    expect(computeHiddenLines(regions, new Set())).toEqual(new Set());
  });

  it('hides the inner block when the inner header is folded', () => {
    expect(computeHiddenLines(regions, new Set([1]))).toEqual(new Set([2]));
  });

  it('hides the whole block when the outer header is folded', () => {
    expect(computeHiddenLines(regions, new Set([0]))).toEqual(new Set([1, 2, 3]));
  });
});
