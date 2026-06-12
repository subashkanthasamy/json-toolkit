export interface TimestampResult {
  ok: boolean;
  iso?: string;
  utc?: string;
  local?: string;
  error?: string;
}

/** Converts epoch seconds (or milliseconds) to ISO / UTC / local strings. */
export function epochToDates(epoch: number, unit: 'seconds' | 'milliseconds'): TimestampResult {
  if (!Number.isFinite(epoch)) return { ok: false, error: 'Enter a numeric timestamp' };
  const ms = unit === 'seconds' ? epoch * 1000 : epoch;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return { ok: false, error: 'Timestamp out of range' };
  return {
    ok: true,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toString(),
  };
}

/** Parses a date string to epoch seconds. */
export function dateToEpochSeconds(input: string): { ok: true; seconds: number } | { ok: false; error: string } {
  const ms = Date.parse(input.trim());
  if (Number.isNaN(ms)) return { ok: false, error: 'Unrecognized date format' };
  return { ok: true, seconds: Math.floor(ms / 1000) };
}
