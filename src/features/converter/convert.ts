import { tryParse } from '../../core/json';
import { toYaml } from './toYaml';
import { toCsv } from './toCsv';
import { toXml } from './toXml';
import { toTypescript } from './toTypescript';
import { fromCsv } from './fromCsv';
import { fromXml } from './fromXml';

export type ConvertMode = 'json-yaml' | 'json-csv' | 'json-xml' | 'json-ts' | 'csv-json' | 'xml-json';

export const CONVERT_MODES: Array<{ id: ConvertMode; label: string; inputLabel: string }> = [
  { id: 'json-yaml', label: 'JSON → YAML', inputLabel: 'JSON' },
  { id: 'json-csv', label: 'JSON → CSV', inputLabel: 'JSON' },
  { id: 'json-xml', label: 'JSON → XML', inputLabel: 'JSON' },
  { id: 'json-ts', label: 'JSON → TypeScript', inputLabel: 'JSON' },
  { id: 'csv-json', label: 'CSV → JSON', inputLabel: 'CSV' },
  { id: 'xml-json', label: 'XML → JSON', inputLabel: 'XML' },
];

export type ConvertResult = { ok: true; output: string } | { ok: false; error: string };

export function convert(mode: ConvertMode, input: string): ConvertResult {
  if (input.trim() === '') return { ok: true, output: '' };
  try {
    if (mode === 'csv-json') return { ok: true, output: fromCsv(input) };
    if (mode === 'xml-json') return { ok: true, output: fromXml(input) };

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
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
  return { ok: false, error: 'Unknown conversion mode' };
}
