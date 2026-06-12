import { JsonValue } from '../../core/json';

type Schema = Record<string, unknown>;

function schemaOf(node: JsonValue): Schema {
  switch (node.kind) {
    case 'string': return { type: 'string' };
    case 'number': return { type: /[.eE]/.test(node.raw) ? 'number' : 'integer' };
    case 'boolean': return { type: 'boolean' };
    case 'null': return { type: 'null' };
    case 'array': {
      if (node.items.length === 0) return { type: 'array', items: {} };
      // Use the first item as the representative item schema.
      return { type: 'array', items: schemaOf(node.items[0]) };
    }
    case 'object': {
      const properties: Schema = {};
      const required: string[] = [];
      for (const e of node.entries) {
        properties[e.key] = schemaOf(e.value);
        required.push(e.key);
      }
      const s: Schema = { type: 'object', properties };
      if (required.length) s.required = required;
      return s;
    }
  }
}

/** Generates a draft-07 JSON Schema from a JSON sample. */
export function toJsonSchema(node: JsonValue): string {
  const schema = {
    $schema: 'http://json-schema.org/draft-07/schema#',
    ...schemaOf(node),
  };
  return JSON.stringify(schema, null, 2);
}
