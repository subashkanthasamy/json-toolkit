import { JsonValue } from '../../core/json';

export type PathSegment = string | number;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** Builds a `$`-rooted path string from segments, e.g. `$.users[0].name`. */
export function buildPath(segments: PathSegment[]): string {
  let out = '$';
  for (const seg of segments) {
    if (typeof seg === 'number') out += `[${seg}]`;
    else if (IDENTIFIER.test(seg)) out += `.${seg}`;
    else out += `[${JSON.stringify(seg)}]`;
  }
  return out;
}

/** Total number of nodes in the subtree (containers and primitives both count). */
export function countNodes(node: JsonValue): number {
  switch (node.kind) {
    case 'array':
      return 1 + node.items.reduce((n, it) => n + countNodes(it), 0);
    case 'object':
      return 1 + node.entries.reduce((n, e) => n + countNodes(e.value), 0);
    default:
      return 1;
  }
}

/** Primitive text used for search matching, or null for containers. */
export function nodeText(node: JsonValue): string | null {
  switch (node.kind) {
    case 'string': return node.value;
    case 'number': return node.raw;
    case 'boolean': return String(node.value);
    case 'null': return 'null';
    default: return null;
  }
}

/** Display text: primitive value, or a collapsed-container summary. */
export function valuePreview(node: JsonValue): string {
  switch (node.kind) {
    case 'string': return JSON.stringify(node.value);
    case 'number': return node.raw;
    case 'boolean': return String(node.value);
    case 'null': return 'null';
    case 'array': return `[…] ${node.items.length} ${node.items.length === 1 ? 'item' : 'items'}`;
    case 'object': return `{…} ${node.entries.length} ${node.entries.length === 1 ? 'key' : 'keys'}`;
  }
}

/** True if this node's key/value matches, or any descendant matches (case-insensitive). */
export function subtreeMatches(node: JsonValue, key: string | null, query: string): boolean {
  if (query === '') return true;
  const q = query.toLowerCase();
  if (key !== null && key.toLowerCase().includes(q)) return true;
  const t = nodeText(node);
  if (t !== null && t.toLowerCase().includes(q)) return true;
  if (node.kind === 'array') return node.items.some((it) => subtreeMatches(it, null, query));
  if (node.kind === 'object') return node.entries.some((e) => subtreeMatches(e.value, e.key, query));
  return false;
}

/** Path keys of every container node, for Expand all. */
export function collectContainerPaths(node: JsonValue, segments: PathSegment[] = []): string[] {
  const paths: string[] = [];
  if (node.kind === 'array') {
    paths.push(buildPath(segments));
    node.items.forEach((it, i) => paths.push(...collectContainerPaths(it, [...segments, i])));
  } else if (node.kind === 'object') {
    paths.push(buildPath(segments));
    node.entries.forEach((e) => paths.push(...collectContainerPaths(e.value, [...segments, e.key])));
  }
  return paths;
}
