type Jsonish = string | number | boolean | null | { [k: string]: Jsonish } | Jsonish[];

function elementToJson(el: Element): Jsonish {
  const obj: Record<string, Jsonish> = {};

  // attributes as @name
  for (const attr of Array.from(el.attributes)) {
    obj[`@${attr.name}`] = attr.value;
  }

  const childElements = Array.from(el.children);
  if (childElements.length === 0) {
    const text = (el.textContent ?? '').trim();
    if (Object.keys(obj).length === 0) return text;
    if (text !== '') obj['#text'] = text;
    return obj;
  }

  for (const child of childElements) {
    const key = child.nodeName;
    const value = elementToJson(child);
    if (key in obj) {
      const existing = obj[key];
      if (Array.isArray(existing)) existing.push(value);
      else obj[key] = [existing, value];
    } else {
      obj[key] = value;
    }
  }
  return obj;
}

/** Converts XML to JSON text using the platform DOMParser. Throws on malformed XML. */
export function fromXml(xml: string): string {
  if (typeof DOMParser === 'undefined') {
    throw new Error('XML parsing is unavailable in this environment');
  }
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('Invalid XML');
  }
  const root = doc.documentElement;
  if (!root) throw new Error('Invalid XML: no root element');
  return JSON.stringify({ [root.nodeName]: elementToJson(root) }, null, 2);
}
