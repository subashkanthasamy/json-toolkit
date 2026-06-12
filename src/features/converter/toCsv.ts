import { JsonValue } from '../../core/json';

function cell(node: JsonValue): string {
  switch (node.kind) {
    case 'string': return node.value;
    case 'number': return node.raw;
    case 'boolean': return String(node.value);
    case 'null': return '';
    // nested containers are JSON-encoded into a single cell
    case 'array': return JSON.stringify(node.items);
    case 'object': return JSON.stringify(node.entries);
  }
}

function escape(value: string): string {
  if (/[",\n\r]/.test(value)) return '"' + value.replace(/"/g, '""') + '"';
  return value;
}

/** Converts a top-level array of objects to CSV. Throws on unsupported shapes. */
export function toCsv(node: JsonValue): string {
  if (node.kind !== 'array') {
    throw new Error('CSV export requires a top-level JSON array');
  }
  if (node.items.length === 0) return '';
  if (!node.items.every((it) => it.kind === 'object')) {
    throw new Error('CSV export requires an array of objects');
  }

  // Column order: first appearance across all rows.
  const columns: string[] = [];
  for (const item of node.items) {
    if (item.kind === 'object') {
      for (const e of item.entries) if (!columns.includes(e.key)) columns.push(e.key);
    }
  }

  const lines = [columns.map(escape).join(',')];
  for (const item of node.items) {
    if (item.kind !== 'object') continue;
    const row = columns.map((col) => {
      const entry = item.entries.find((e) => e.key === col);
      return entry ? escape(cell(entry.value)) : '';
    });
    lines.push(row.join(','));
  }
  return lines.join('\n');
}
