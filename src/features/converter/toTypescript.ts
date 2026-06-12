import { JsonValue } from '../../core/json';

function unify(types: string[]): string {
  const unique = Array.from(new Set(types));
  if (unique.length === 0) return 'unknown';
  if (unique.length === 1) return unique[0];
  return unique.join(' | ');
}

function typeOf(node: JsonValue): string {
  switch (node.kind) {
    case 'string': return 'string';
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    case 'null': return 'null';
    case 'array': {
      if (node.items.length === 0) return 'unknown[]';
      const elem = unify(node.items.map(typeOf));
      return /[| ]/.test(elem) ? `(${elem})[]` : `${elem}[]`;
    }
    case 'object': {
      if (node.entries.length === 0) return 'Record<string, unknown>';
      const fields = node.entries
        .map((e) => `  ${propName(e.key)}: ${typeOf(e.value)};`)
        .join('\n');
      return `{\n${fields}\n}`;
    }
  }
}

function propName(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

export function toTypescript(node: JsonValue, name = 'Root'): string {
  if (node.kind === 'object') {
    return `export interface ${name} ${typeOf(node)}`;
  }
  return `export type ${name} = ${typeOf(node)};`;
}
