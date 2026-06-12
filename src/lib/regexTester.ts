export interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
}
export type RegexResult =
  | { ok: true; matches: RegexMatch[] }
  | { ok: false; error: string };

/** Runs a regex against text and returns all matches (auto-adds the global flag). */
export function testRegex(pattern: string, flags: string, text: string): RegexResult {
  if (pattern === '') return { ok: true, matches: [] };
  let re: RegExp;
  try {
    const g = flags.includes('g') ? flags : flags + 'g';
    re = new RegExp(pattern, g);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Invalid regular expression' };
  }
  const matches: RegexMatch[] = [];
  let m: RegExpExecArray | null;
  let guard = 0;
  while ((m = re.exec(text)) !== null) {
    matches.push({ match: m[0], index: m.index, groups: m.slice(1).map((g) => g ?? '') });
    if (m.index === re.lastIndex) re.lastIndex++; // avoid infinite loop on empty match
    if (++guard > 10000) break;
  }
  return { ok: true, matches };
}
