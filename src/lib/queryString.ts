/** Coerces a query value to boolean/number/string. */
function coerce(v: string): string | number | boolean {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

export function queryToJson(qs: string): string {
  const s = qs.trim().replace(/^\?/, '');
  const params = new URLSearchParams(s);
  const out: Record<string, unknown> = {};
  for (const [k, v] of params.entries()) {
    const val = coerce(v);
    if (k in out) {
      const cur = out[k];
      if (Array.isArray(cur)) cur.push(val);
      else out[k] = [cur, val];
    } else {
      out[k] = val;
    }
  }
  return JSON.stringify(out, null, 2);
}

/** Serializes a flat JSON object to a query string (arrays repeat the key). */
export function jsonToQuery(json: string): string {
  const obj = JSON.parse(json);
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    throw new Error('Expected a JSON object');
  }
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) v.forEach((item) => params.append(k, String(item)));
    else if (v !== null && typeof v === 'object') params.append(k, JSON.stringify(v));
    else params.append(k, String(v));
  }
  return params.toString();
}
