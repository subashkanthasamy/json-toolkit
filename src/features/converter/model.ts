import { JsonValue } from '../../core/json';

export type ModelType =
  | { kind: 'string' }
  | { kind: 'int' }
  | { kind: 'double' }
  | { kind: 'bool' }
  | { kind: 'any' }
  | { kind: 'list'; of: ModelType }
  | { kind: 'ref'; name: string };

export interface Field {
  jsonKey: string;
  type: ModelType;
  nullable: boolean;
}
export interface ModelClass {
  name: string;
  fields: Field[];
}
export interface Model {
  classes: ModelClass[];
}

function pascal(key: string): string {
  const parts = key.split(/[^A-Za-z0-9]+/).filter(Boolean);
  let s = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
  if (!s) s = 'Item';
  if (/^[0-9]/.test(s)) s = 'N' + s;
  return s;
}

function singular(name: string): string {
  if (/ies$/.test(name)) return name.slice(0, -3) + 'y';
  if (/sses$/.test(name)) return name.slice(0, -2);
  if (/s$/.test(name) && !/ss$/.test(name)) return name.slice(0, -1);
  return name;
}

type ObjEntry = { key: string; value: JsonValue };

/** Merges the entries of several object nodes into one synthetic entry list
 *  (union of keys in first-seen order; first non-null value wins per key). */
function mergeObjects(items: JsonValue[]): ObjEntry[] {
  const order: string[] = [];
  const chosen = new Map<string, JsonValue>();
  for (const it of items) {
    if (it.kind !== 'object') continue;
    for (const e of it.entries) {
      if (!chosen.has(e.key)) { order.push(e.key); chosen.set(e.key, e.value); }
      else if (chosen.get(e.key)!.kind === 'null' && e.value.kind !== 'null') chosen.set(e.key, e.value);
    }
  }
  return order.map((k) => ({ key: k, value: chosen.get(k)! }));
}

export function inferModel(root: JsonValue, rootName = 'Root'): Model {
  const classes: ModelClass[] = [];
  const used = new Set<string>();

  const uniqueName = (base: string): string => {
    const b = base || 'Item';
    let n = b;
    let i = 2;
    while (used.has(n)) { n = b + i; i++; }
    used.add(n);
    return n;
  };

  const buildClass = (entries: ObjEntry[], nameHint: string): string => {
    const name = uniqueName(pascal(nameHint));
    const cls: ModelClass = { name, fields: [] };
    classes.push(cls); // push before children so the parent renders first
    cls.fields = entries.map((e) => ({
      jsonKey: e.key,
      type: typeOf(e.value, pascal(e.key)),
      nullable: e.value.kind === 'null',
    }));
    return name;
  };

  const typeOf = (value: JsonValue, nameHint: string): ModelType => {
    switch (value.kind) {
      case 'string': return { kind: 'string' };
      case 'number': return /[.eE]/.test(value.raw) ? { kind: 'double' } : { kind: 'int' };
      case 'boolean': return { kind: 'bool' };
      case 'null': return { kind: 'any' };
      case 'object': return { kind: 'ref', name: buildClass(value.entries, nameHint) };
      case 'array': {
        if (value.items.length === 0) return { kind: 'list', of: { kind: 'any' } };
        if (value.items.every((i) => i.kind === 'object')) {
          const ref = buildClass(mergeObjects(value.items), singular(nameHint));
          return { kind: 'list', of: { kind: 'ref', name: ref } };
        }
        const sample = value.items.find((i) => i.kind !== 'null') ?? value.items[0];
        return { kind: 'list', of: typeOf(sample, singular(nameHint)) };
      }
    }
  };

  if (root.kind === 'object') {
    buildClass(root.entries, rootName);
  } else if (root.kind === 'array' && root.items.length > 0 && root.items.every((i) => i.kind === 'object')) {
    buildClass(mergeObjects(root.items), singular(rootName));
  } else {
    classes.push({ name: uniqueName(pascal(rootName)), fields: [{ jsonKey: 'value', type: typeOf(root, 'Value'), nullable: false }] });
  }

  return { classes };
}
