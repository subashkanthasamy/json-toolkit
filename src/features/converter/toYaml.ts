import { JsonValue } from '../../core/json';

const INDENT = '  ';

function isScalar(n: JsonValue): boolean {
  return n.kind !== 'object' && n.kind !== 'array';
}
function isEmptyContainer(n: JsonValue): boolean {
  return (n.kind === 'object' && n.entries.length === 0) || (n.kind === 'array' && n.items.length === 0);
}

function needsQuote(s: string): boolean {
  if (s === '') return true;
  if (/^\s|\s$/.test(s)) return true;
  if (/[:#\[\]{},&*!|>'"%@`]/.test(s)) return true;
  if (/^[-?]/.test(s)) return true;
  if (/^(true|false|null|~|yes|no|on|off)$/i.test(s)) return true;
  if (/^[+-]?(\d|\.\d)/.test(s)) return true;
  if (s.includes('\n')) return true;
  return false;
}

function scalar(n: JsonValue): string {
  switch (n.kind) {
    case 'string': return needsQuote(n.value) ? JSON.stringify(n.value) : n.value;
    case 'number': return n.raw;
    case 'boolean': return String(n.value);
    case 'null': return 'null';
    default: return '';
  }
}

function keyStr(key: string): string {
  return needsQuote(key) ? JSON.stringify(key) : key;
}

function inlineValue(n: JsonValue): string {
  if (n.kind === 'object') return '{}';
  if (n.kind === 'array') return '[]';
  return scalar(n);
}

function dump(node: JsonValue, depth: number): string {
  const pad = INDENT.repeat(depth);

  if (node.kind === 'object') {
    if (node.entries.length === 0) return `${pad}{}`;
    return node.entries
      .map((e) => {
        const k = keyStr(e.key);
        if (isScalar(e.value) || isEmptyContainer(e.value)) {
          return `${pad}${k}: ${inlineValue(e.value)}`;
        }
        return `${pad}${k}:\n${dump(e.value, depth + 1)}`;
      })
      .join('\n');
  }

  if (node.kind === 'array') {
    if (node.items.length === 0) return `${pad}[]`;
    return node.items
      .map((it) => {
        if (isScalar(it) || isEmptyContainer(it)) {
          return `${pad}- ${inlineValue(it)}`;
        }
        if (it.kind === 'object') {
          const body = dump(it, depth + 1).split('\n');
          const indentLen = INDENT.repeat(depth + 1).length;
          body[0] = `${pad}- ${body[0].slice(indentLen)}`;
          return body.join('\n');
        }
        // nested array
        return `${pad}-\n${dump(it, depth + 1)}`;
      })
      .join('\n');
  }

  return `${pad}${scalar(node)}`;
}

export function toYaml(node: JsonValue): string {
  return dump(node, 0) + '\n';
}
