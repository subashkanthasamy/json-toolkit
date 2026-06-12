export type BaseResult = { ok: true; value: string } | { ok: false; error: string };

/** Converts an integer string from one base (2-36) to another. */
export function convertBase(value: string, fromBase: number, toBase: number): BaseResult {
  const v = value.trim().toLowerCase();
  if (v === '') return { ok: false, error: 'Enter a value' };
  if (fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36) {
    return { ok: false, error: 'Base must be between 2 and 36' };
  }
  const neg = v.startsWith('-');
  const digits = neg ? v.slice(1) : v;
  if (digits === '') return { ok: false, error: 'Enter a value' };
  const isValid = [...digits].every((c) => {
    const d = parseInt(c, 36);
    return !Number.isNaN(d) && d < fromBase;
  });
  if (!isValid) return { ok: false, error: `Invalid digits for base ${fromBase}` };
  const n = parseInt(digits, fromBase);
  if (Number.isNaN(n)) return { ok: false, error: `Invalid number for base ${fromBase}` };
  return { ok: true, value: (neg ? '-' : '') + n.toString(toBase) };
}

export const COMMON_BASES = [
  { label: 'Binary (2)', value: 2 },
  { label: 'Octal (8)', value: 8 },
  { label: 'Decimal (10)', value: 10 },
  { label: 'Hex (16)', value: 16 },
];
