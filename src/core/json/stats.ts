import { JsonValue } from './types';

export interface JsonStats {
  objects: number;
  arrays: number;
  keys: number;
  depth: number;
  nodes: number;
}

/** Walks the AST collecting structural statistics. Root is depth 1. */
export function computeStats(node: JsonValue): JsonStats {
  let objects = 0;
  let arrays = 0;
  let keys = 0;
  let nodes = 0;
  let maxDepth = 0;

  function walk(n: JsonValue, depth: number): void {
    nodes++;
    if (depth > maxDepth) maxDepth = depth;
    if (n.kind === 'object') {
      objects++;
      keys += n.entries.length;
      for (const e of n.entries) walk(e.value, depth + 1);
    } else if (n.kind === 'array') {
      arrays++;
      for (const it of n.items) walk(it, depth + 1);
    }
  }

  walk(node, 1);
  return { objects, arrays, keys, depth: maxDepth, nodes };
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
