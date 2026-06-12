import { tryParse } from '../../core/json';
import { toYaml } from './toYaml';
import { toCsv } from './toCsv';
import { toXml } from './toXml';
import { toTypescript } from './toTypescript';
import { toJsonSchema } from './toJsonSchema';
import { toKotlin, toJava, toDart, toSwift, toCsharp } from './languageModels';
import { fromCsv } from './fromCsv';
import { fromXml } from './fromXml';
import { fromYaml } from './fromYaml';

export type ConvertMode =
  | 'json-yaml' | 'json-csv' | 'json-xml' | 'json-ts' | 'json-schema'
  | 'json-kotlin' | 'json-java' | 'json-dart' | 'json-swift' | 'json-csharp'
  | 'csv-json' | 'xml-json' | 'yaml-json';

export interface ConvertModeInfo {
  id: ConvertMode;
  label: string;
  group: 'Data formats' | 'Code models' | 'To JSON';
  inputLabel: string;
  inputLang: string;
  outputLang: string;
  ext: string; // download extension for the output
}

export const CONVERT_MODES: ConvertModeInfo[] = [
  { id: 'json-yaml', label: 'JSON → YAML', group: 'Data formats', inputLabel: 'JSON', inputLang: 'json', outputLang: 'yaml', ext: 'yaml' },
  { id: 'json-csv', label: 'JSON → CSV', group: 'Data formats', inputLabel: 'JSON', inputLang: 'json', outputLang: 'plaintext', ext: 'csv' },
  { id: 'json-xml', label: 'JSON → XML', group: 'Data formats', inputLabel: 'JSON', inputLang: 'json', outputLang: 'xml', ext: 'xml' },
  { id: 'json-schema', label: 'JSON → JSON Schema', group: 'Data formats', inputLabel: 'JSON', inputLang: 'json', outputLang: 'json', ext: 'json' },
  { id: 'json-ts', label: 'JSON → TypeScript', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'typescript', ext: 'ts' },
  { id: 'json-kotlin', label: 'JSON → Kotlin', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'kotlin', ext: 'kt' },
  { id: 'json-java', label: 'JSON → Java', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'java', ext: 'java' },
  { id: 'json-dart', label: 'JSON → Dart', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'dart', ext: 'dart' },
  { id: 'json-swift', label: 'JSON → Swift', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'swift', ext: 'swift' },
  { id: 'json-csharp', label: 'JSON → C#', group: 'Code models', inputLabel: 'JSON', inputLang: 'json', outputLang: 'csharp', ext: 'cs' },
  { id: 'csv-json', label: 'CSV → JSON', group: 'To JSON', inputLabel: 'CSV', inputLang: 'plaintext', outputLang: 'json', ext: 'json' },
  { id: 'xml-json', label: 'XML → JSON', group: 'To JSON', inputLabel: 'XML', inputLang: 'xml', outputLang: 'json', ext: 'json' },
  { id: 'yaml-json', label: 'YAML → JSON', group: 'To JSON', inputLabel: 'YAML', inputLang: 'yaml', outputLang: 'json', ext: 'json' },
];

/** Returns the reverse conversion mode when one exists (for the Swap button). */
export function inverseMode(mode: ConvertMode): ConvertMode | null {
  const map: Partial<Record<ConvertMode, ConvertMode>> = {
    'json-yaml': 'yaml-json', 'yaml-json': 'json-yaml',
    'json-xml': 'xml-json', 'xml-json': 'json-xml',
    'json-csv': 'csv-json', 'csv-json': 'json-csv',
  };
  return map[mode] ?? null;
}

export type ConvertResult = { ok: true; output: string } | { ok: false; error: string };

export function convert(mode: ConvertMode, input: string): ConvertResult {
  if (input.trim() === '') return { ok: true, output: '' };
  try {
    if (mode === 'csv-json') return { ok: true, output: fromCsv(input) };
    if (mode === 'xml-json') return { ok: true, output: fromXml(input) };
    if (mode === 'yaml-json') return { ok: true, output: fromYaml(input) };

    const r = tryParse(input);
    if (!r.ok) {
      const p = r.error.position;
      return { ok: false, error: `Invalid JSON — line ${p.line}, col ${p.column}: ${r.error.message}` };
    }
    switch (mode) {
      case 'json-yaml': return { ok: true, output: toYaml(r.value) };
      case 'json-csv': return { ok: true, output: toCsv(r.value) };
      case 'json-xml': return { ok: true, output: toXml(r.value) };
      case 'json-ts': return { ok: true, output: toTypescript(r.value) };
      case 'json-schema': return { ok: true, output: toJsonSchema(r.value) };
      case 'json-kotlin': return { ok: true, output: toKotlin(r.value) };
      case 'json-java': return { ok: true, output: toJava(r.value) };
      case 'json-dart': return { ok: true, output: toDart(r.value) };
      case 'json-swift': return { ok: true, output: toSwift(r.value) };
      case 'json-csharp': return { ok: true, output: toCsharp(r.value) };
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
  return { ok: false, error: 'Unknown conversion mode' };
}
