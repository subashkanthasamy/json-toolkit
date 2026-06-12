import { JsonValue } from '../../core/json';
import { inferModel, Model, ModelType, Field } from './model';

function camel(key: string): string {
  const p = key.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (!p.length) return 'field';
  let s = p.map((w, i) => (i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1))).join('');
  if (/^[0-9]/.test(s)) s = 'n' + s;
  return s;
}
function pascalProp(key: string): string {
  const c = camel(key);
  return c.charAt(0).toUpperCase() + c.slice(1);
}

// ---------- Kotlin ----------
function kotlinType(t: ModelType): string {
  switch (t.kind) {
    case 'string': return 'String';
    case 'int': return 'Int';
    case 'double': return 'Double';
    case 'bool': return 'Boolean';
    case 'any': return 'Any?';
    case 'list': return `List<${kotlinType(t.of)}>`;
    case 'ref': return t.name;
  }
}
export function toKotlin(node: JsonValue, rootName = 'Root'): string {
  return render(inferModel(node, rootName), (cls) =>
    `data class ${cls.name}(\n` +
    cls.fields.map((f) => `    val ${camel(f.jsonKey)}: ${kotlinType(f.type)}${nul(f, kotlinType)}`).join(',\n') +
    `\n)`,
  );
}

// ---------- Java ----------
function javaType(t: ModelType, boxed = false): string {
  switch (t.kind) {
    case 'string': return 'String';
    case 'int': return boxed ? 'Integer' : 'int';
    case 'double': return boxed ? 'Double' : 'double';
    case 'bool': return boxed ? 'Boolean' : 'boolean';
    case 'any': return 'Object';
    case 'list': return `List<${javaType(t.of, true)}>`;
    case 'ref': return t.name;
  }
}
export function toJava(node: JsonValue, rootName = 'Root'): string {
  return render(inferModel(node, rootName), (cls) =>
    `public class ${cls.name} {\n` +
    cls.fields.map((f) => `    public ${javaType(f.type, f.nullable)} ${camel(f.jsonKey)};`).join('\n') +
    `\n}`,
  );
}

// ---------- Dart ----------
function dartType(t: ModelType): string {
  switch (t.kind) {
    case 'string': return 'String';
    case 'int': return 'int';
    case 'double': return 'double';
    case 'bool': return 'bool';
    case 'any': return 'dynamic';
    case 'list': return `List<${dartType(t.of)}>`;
    case 'ref': return t.name;
  }
}
export function toDart(node: JsonValue, rootName = 'Root'): string {
  return render(inferModel(node, rootName), (cls) =>
    `class ${cls.name} {\n` +
    cls.fields.map((f) => `  final ${dartType(f.type)}${f.nullable ? '?' : ''} ${camel(f.jsonKey)};`).join('\n') +
    `\n\n  ${cls.name}({${cls.fields.map((f) => `${f.nullable ? '' : 'required '}this.${camel(f.jsonKey)}`).join(', ')}});` +
    `\n}`,
  );
}

// ---------- Swift ----------
function swiftType(t: ModelType): string {
  switch (t.kind) {
    case 'string': return 'String';
    case 'int': return 'Int';
    case 'double': return 'Double';
    case 'bool': return 'Bool';
    case 'any': return 'String';
    case 'list': return `[${swiftType(t.of)}]`;
    case 'ref': return t.name;
  }
}
export function toSwift(node: JsonValue, rootName = 'Root'): string {
  return render(inferModel(node, rootName), (cls) =>
    `struct ${cls.name}: Codable {\n` +
    cls.fields.map((f) => `    let ${camel(f.jsonKey)}: ${swiftType(f.type)}${f.nullable ? '?' : ''}`).join('\n') +
    `\n}`,
  );
}

// ---------- C# ----------
function csType(t: ModelType): string {
  switch (t.kind) {
    case 'string': return 'string';
    case 'int': return 'int';
    case 'double': return 'double';
    case 'bool': return 'bool';
    case 'any': return 'object';
    case 'list': return `List<${csType(t.of)}>`;
    case 'ref': return t.name;
  }
}
export function toCsharp(node: JsonValue, rootName = 'Root'): string {
  return render(inferModel(node, rootName), (cls) =>
    `public class ${cls.name}\n{\n` +
    cls.fields.map((f) => `    public ${csType(f.type)}${f.nullable ? '?' : ''} ${pascalProp(f.jsonKey)} { get; set; }`).join('\n') +
    `\n}`,
  );
}

// shared helpers
function nul(f: Field, mapper: (t: ModelType) => string): string {
  // Kotlin: mark nullable fields that aren't already nullable (Any?)
  return f.nullable && !mapper(f.type).endsWith('?') ? '?' : '';
}
function render(model: Model, renderClass: (c: Model['classes'][number]) => string): string {
  return model.classes.map(renderClass).join('\n\n');
}
