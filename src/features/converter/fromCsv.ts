/** Parses CSV text (RFC 4180-ish: quotes, escaped quotes, embedded newlines) into rows. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const pushField = () => { row.push(field); field = ''; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };

  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"') { inQuotes = true; i++; continue; }
    if (c === ',') { pushField(); i++; continue; }
    if (c === '\r') { i++; continue; }
    if (c === '\n') { pushRow(); i++; continue; }
    field += c; i++;
  }
  // flush trailing field/row unless input ended exactly on a newline
  if (field !== '' || row.length > 0) pushRow();
  return rows;
}

function coerce(value: string): string | number | boolean | null {
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(value)) return Number(value);
  return value;
}

/** Converts CSV to a JSON array of objects (first row = headers). */
export function fromCsv(csv: string): string {
  const rows = parseCsv(csv);
  if (rows.length === 0) return '[]';
  const headers = rows[0];
  const objects = rows.slice(1).map((row) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => { obj[h] = coerce(row[idx] ?? ''); });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}
