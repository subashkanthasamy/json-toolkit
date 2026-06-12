import { JsonValue } from './types';
import { parse } from './parser';

export interface FormatOptions {
  /** Number of spaces, or a literal indent unit such as '\t'. Default: 2. */
  indent?: number | string;
  /** Line-ending string. Default: '\n'. */
  newline?: string;
}

function resolveIndentUnit(indent: number | string): string {
  return typeof indent === 'number' ? ' '.repeat(indent) : indent;
}

function escapeString(s: string): string {
  let out = '"';
  for (const ch of s) {
    switch (ch) {
      case '"': out += '\\"'; break;
      case '\\': out += '\\\\'; break;
      case '\b': out += '\\b'; break;
      case '\f': out += '\\f'; break;
      case '\n': out += '\\n'; break;
      case '\r': out += '\\r'; break;
      case '\t': out += '\\t'; break;
      default:
        if (ch < ' ') {
          out += '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
        } else {
          out += ch;
        }
    }
  }
  return out + '"';
}

function render(node: JsonValue, indentUnit: string, newline: string, level: number): string {
  const pretty = indentUnit !== '';
  const pad = pretty ? indentUnit.repeat(level + 1) : '';
  const padEnd = pretty ? indentUnit.repeat(level) : '';
  const nl = pretty ? newline : '';
  const sep = pretty ? ': ' : ':';

  switch (node.kind) {
    case 'string': return escapeString(node.value);
    case 'number': return node.raw;
    case 'boolean': return node.value ? 'true' : 'false';
    case 'null': return 'null';
    case 'array': {
      if (node.items.length === 0) return '[]';
      const body = node.items
        .map((it) => pad + render(it, indentUnit, newline, level + 1))
        .join(',' + nl);
      return '[' + nl + body + nl + padEnd + ']';
    }
    case 'object': {
      if (node.entries.length === 0) return '{}';
      const body = node.entries
        .map((e) => pad + escapeString(e.key) + sep + render(e.value, indentUnit, newline, level + 1))
        .join(',' + nl);
      return '{' + nl + body + nl + padEnd + '}';
    }
  }
}

/** Serializes an already-parsed AST node. Used for pretty-print, minify, and copy-value. */
export function stringifyValue(node: JsonValue, options: FormatOptions = {}): string {
  const indentUnit = resolveIndentUnit(options.indent ?? 2);
  const newline = options.newline ?? '\n';
  return render(node, indentUnit, newline, 0);
}

export function prettyPrint(input: string, options: FormatOptions = {}): string {
  return stringifyValue(parse(input), options);
}

export function minify(input: string): string {
  return render(parse(input), '', '', 0);
}
