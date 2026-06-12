import { JsonValue } from '../../core/json';

function escapeText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function scalarText(node: JsonValue): string {
  switch (node.kind) {
    case 'string': return escapeText(node.value);
    case 'number': return node.raw;
    case 'boolean': return String(node.value);
    case 'null': return '';
    default: return '';
  }
}

/** Sanitizes an object key into a valid-ish XML element name. */
function tagName(key: string): string {
  const cleaned = key.replace(/[^A-Za-z0-9_.-]/g, '_');
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : `_${cleaned}`;
}

function element(name: string, node: JsonValue, depth: number): string {
  const pad = '  '.repeat(depth);
  if (node.kind === 'object') {
    if (node.entries.length === 0) return `${pad}<${name}/>`;
    const inner = node.entries.map((e) => element(tagName(e.key), e.value, depth + 1)).join('\n');
    return `${pad}<${name}>\n${inner}\n${pad}</${name}>`;
  }
  if (node.kind === 'array') {
    if (node.items.length === 0) return `${pad}<${name}/>`;
    // repeat the element for each item
    return node.items.map((it) => element(name, it, depth)).join('\n');
  }
  const text = scalarText(node);
  return text === '' && node.kind === 'null' ? `${pad}<${name}/>` : `${pad}<${name}>${text}</${name}>`;
}

export function toXml(node: JsonValue): string {
  const header = '<?xml version="1.0" encoding="UTF-8"?>\n';
  // Always emit a single <root> wrapper.
  if (node.kind === 'object') {
    if (node.entries.length === 0) return header + '<root/>';
    const inner = node.entries.map((e) => element(tagName(e.key), e.value, 1)).join('\n');
    return `${header}<root>\n${inner}\n</root>`;
  }
  if (node.kind === 'array') {
    if (node.items.length === 0) return header + '<root/>';
    const inner = node.items.map((it) => element('item', it, 1)).join('\n');
    return `${header}<root>\n${inner}\n</root>`;
  }
  return `${header}<root>${scalarText(node)}</root>`;
}
