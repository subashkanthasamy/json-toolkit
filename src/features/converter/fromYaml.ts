/**
 * Minimal YAML → JSON converter for common block + inline-flow YAML.
 *
 * Supported: block mappings, block sequences, nesting by indentation, plain /
 * single / double quoted scalars, numbers, booleans (true/false), null (null/~/empty),
 * inline flow arrays [a, b] and maps {a: 1}, `#` comments, `---`/`...` document markers.
 * NOT supported: anchors/aliases, `|`/`>` block scalars, merge keys, tags, multi-doc.
 */

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
interface Line { indent: number; text: string; }

function stripComment(line: string): string {
  let inS = false; let inD = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" && !inD) inS = !inS;
    else if (c === '"' && !inS) inD = !inD;
    else if (c === '#' && !inS && !inD && (i === 0 || line[i - 1] === ' ' || line[i - 1] === '\t')) {
      return line.slice(0, i);
    }
  }
  return line;
}

function scalar(raw: string): Json {
  const s = raw.trim();
  if (s === '' || s === '~' || s === 'null' || s === 'Null' || s === 'NULL') return null;
  if (s === 'true' || s === 'True' || s === 'TRUE') return true;
  if (s === 'false' || s === 'False' || s === 'FALSE') return false;
  if (s.startsWith('"')) return JSON.parse(s);
  if (s.startsWith("'")) return s.slice(1, -1).replace(/''/g, "'");
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(s)) return Number(s);
  return s;
}

// ---- inline flow ([...] / {...}) ----
function parseFlow(s: string): Json {
  let i = 0;
  const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  function value(): Json {
    ws();
    if (s[i] === '[') return arr();
    if (s[i] === '{') return obj();
    return scalar(token());
  }
  function token(): string {
    ws();
    if (s[i] === '"' || s[i] === "'") {
      const q = s[i++]; let out = q;
      while (i < s.length) { out += s[i]; if (s[i] === q && (q !== "'" || s[i + 1] !== "'")) { i++; break; } if (s[i] === q) { out += s[++i]; } i++; }
      return out;
    }
    let start = i;
    while (i < s.length && !'[]{},:'.includes(s[i])) i++;
    return s.slice(start, i).trim();
  }
  function arr(): Json {
    const a: Json[] = []; i++; ws();
    if (s[i] === ']') { i++; return a; }
    while (i < s.length) { a.push(value()); ws(); if (s[i] === ',') { i++; continue; } if (s[i] === ']') { i++; break; } break; }
    return a;
  }
  function obj(): Json {
    const o: Record<string, Json> = {}; i++; ws();
    if (s[i] === '}') { i++; return o; }
    while (i < s.length) {
      const k = scalar(token()) as string; ws();
      if (s[i] === ':') i++;
      o[String(k)] = value(); ws();
      if (s[i] === ',') { i++; continue; } if (s[i] === '}') { i++; break; } break;
    }
    return o;
  }
  return value();
}

function scalarOrFlow(s: string): Json {
  const t = s.trim();
  if (t.startsWith('[') || t.startsWith('{')) return parseFlow(t);
  return scalar(t);
}

const MAP_RE = /^(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)'|([^:]+?))\s*:(?:\s+(.*))?$/;
function isMapping(text: string): boolean {
  return !text.startsWith('- ') && text !== '-' && MAP_RE.test(text);
}
function splitMapping(text: string): { key: string; val: string } {
  const m = text.match(MAP_RE)!;
  const key = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2].replace(/''/g, "'") : m[3].trim();
  return { key, val: (m[4] ?? '').trim() };
}

export function parseYaml(input: string): Json {
  const lines: Line[] = input
    .split(/\r?\n/)
    .map((l) => stripComment(l))
    .filter((l) => l.trim() !== '' && l.trim() !== '---' && l.trim() !== '...')
    .map((l) => ({ indent: l.match(/^ */)![0].length, text: l.trim() }));

  let pos = 0;

  function node(): Json {
    if (pos >= lines.length) return null;
    const line = lines[pos];
    if (line.text.startsWith('- ') || line.text === '-') return seq(line.indent);
    if (isMapping(line.text)) return map(line.indent);
    pos++;
    return scalarOrFlow(line.text);
  }

  function seq(indent: number): Json {
    const arr: Json[] = [];
    while (pos < lines.length && lines[pos].indent === indent && (lines[pos].text.startsWith('- ') || lines[pos].text === '-')) {
      const rest = lines[pos].text === '-' ? '' : lines[pos].text.slice(2).trim();
      if (rest === '') {
        pos++;
        arr.push(pos < lines.length && lines[pos].indent > indent ? node() : null);
      } else if (isMapping(rest)) {
        lines[pos] = { indent: indent + 2, text: rest };
        arr.push(map(indent + 2));
      } else {
        pos++;
        arr.push(scalarOrFlow(rest));
      }
    }
    return arr;
  }

  function map(indent: number): Json {
    const obj: Record<string, Json> = {};
    while (pos < lines.length && lines[pos].indent === indent && isMapping(lines[pos].text)) {
      const { key, val } = splitMapping(lines[pos].text);
      pos++;
      if (val === '') {
        obj[key] = pos < lines.length && lines[pos].indent > indent ? node() : null;
      } else {
        obj[key] = scalarOrFlow(val);
      }
    }
    return obj;
  }

  return node();
}

export function fromYaml(input: string): string {
  if (input.trim() === '') return 'null';
  return JSON.stringify(parseYaml(input), null, 2);
}
