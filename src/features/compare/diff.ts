import { JsonValue, stringifyValue } from '../../core/json';

export type DiffType = 'added' | 'removed' | 'changed';

export interface DiffEntry {
  path: string;
  type: DiffType;
  left?: string;
  right?: string;
}

export interface DiffOptions {
  /** Compare arrays as multisets (order-insensitive). */
  ignoreOrder: boolean;
}

/** Minified canonical form of a node, used for equality and previews. */
function canon(node: JsonValue): string {
  return stringifyValue(node, { indent: 0 });
}

function walk(a: JsonValue, b: JsonValue, path: string, opts: DiffOptions, out: DiffEntry[]): void {
  if (a.kind !== b.kind) {
    out.push({ path, type: 'changed', left: canon(a), right: canon(b) });
    return;
  }

  if (a.kind === 'object' && b.kind === 'object') {
    const keys: string[] = [];
    const seen = new Set<string>();
    for (const e of [...a.entries, ...b.entries]) {
      if (!seen.has(e.key)) { seen.add(e.key); keys.push(e.key); }
    }
    for (const k of keys) {
      const av = a.entries.find((e) => e.key === k);
      const bv = b.entries.find((e) => e.key === k);
      const p = `${path}.${k}`;
      if (av && !bv) out.push({ path: p, type: 'removed', left: canon(av.value) });
      else if (!av && bv) out.push({ path: p, type: 'added', right: canon(bv.value) });
      else if (av && bv) walk(av.value, bv.value, p, opts, out);
    }
    return;
  }

  if (a.kind === 'array' && b.kind === 'array') {
    if (opts.ignoreOrder) {
      const bCanon = b.items.map(canon);
      const used = new Array(b.items.length).fill(false);
      for (const item of a.items) {
        const c = canon(item);
        const idx = bCanon.findIndex((x, i) => !used[i] && x === c);
        if (idx >= 0) used[idx] = true;
        else out.push({ path: `${path}[*]`, type: 'removed', left: c });
      }
      b.items.forEach((item, i) => {
        if (!used[i]) out.push({ path: `${path}[*]`, type: 'added', right: canon(item) });
      });
    } else {
      const max = Math.max(a.items.length, b.items.length);
      for (let i = 0; i < max; i++) {
        const p = `${path}[${i}]`;
        if (i >= a.items.length) out.push({ path: p, type: 'added', right: canon(b.items[i]) });
        else if (i >= b.items.length) out.push({ path: p, type: 'removed', left: canon(a.items[i]) });
        else walk(a.items[i], b.items[i], p, opts, out);
      }
    }
    return;
  }

  // same-kind scalars
  if (canon(a) !== canon(b)) {
    out.push({ path, type: 'changed', left: canon(a), right: canon(b) });
  }
}

export function diffJson(a: JsonValue, b: JsonValue, opts: DiffOptions): DiffEntry[] {
  const out: DiffEntry[] = [];
  walk(a, b, '$', opts, out);
  return out;
}

export function summarize(entries: DiffEntry[]): { added: number; removed: number; changed: number } {
  return {
    added: entries.filter((e) => e.type === 'added').length,
    removed: entries.filter((e) => e.type === 'removed').length,
    changed: entries.filter((e) => e.type === 'changed').length,
  };
}
