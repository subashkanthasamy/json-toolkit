export type HlType = 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punct' | 'text';

export interface HlToken {
  type: HlType;
  value: string;
}

/**
 * Tolerant tokenizer for syntax highlighting. Never throws (handles partial /
 * invalid JSON), and the concatenation of token values always equals the input
 * so the overlay aligns with the textarea character-for-character.
 */
export function highlightTokens(text: string): HlToken[] {
  const tokens: HlToken[] = [];
  let i = 0;
  const n = text.length;

  while (i < n) {
    const ch = text[i];

    if (ch === '"') {
      let j = i + 1;
      let escaped = false;
      while (j < n) {
        const c = text[j];
        if (escaped) { escaped = false; j++; continue; }
        if (c === '\\') { escaped = true; j++; continue; }
        if (c === '"') { j++; break; }
        if (c === '\n') break; // unterminated; stop at line end
        j++;
      }
      tokens.push({ type: 'string', value: text.slice(i, j) });
      i = j;
      continue;
    }

    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const m = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
      if (m && m[0]) {
        tokens.push({ type: 'number', value: m[0] });
        i += m[0].length;
        continue;
      }
    }

    if (ch >= 'a' && ch <= 'z') {
      const lit = /^(true|false|null)/.exec(text.slice(i));
      if (lit) {
        tokens.push({ type: lit[0] === 'null' ? 'null' : 'boolean', value: lit[0] });
        i += lit[0].length;
        continue;
      }
      const word = /^[A-Za-z]+/.exec(text.slice(i))!;
      tokens.push({ type: 'text', value: word[0] });
      i += word[0].length;
      continue;
    }

    if ('{}[],:'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch });
      i++;
      continue;
    }

    tokens.push({ type: 'text', value: ch });
    i++;
  }

  // A string immediately followed by ':' (skipping whitespace) is an object key.
  for (let k = 0; k < tokens.length; k++) {
    if (tokens[k].type !== 'string') continue;
    let m = k + 1;
    while (m < tokens.length && tokens[m].type === 'text' && tokens[m].value.trim() === '') m++;
    if (m < tokens.length && tokens[m].type === 'punct' && tokens[m].value === ':') {
      tokens[k] = { type: 'key', value: tokens[k].value };
    }
  }

  return tokens;
}
