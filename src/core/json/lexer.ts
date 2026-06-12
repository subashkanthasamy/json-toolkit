import { Position, JsonSyntaxError } from './types';

export type TokenType =
  | 'lbrace' | 'rbrace' | 'lbracket' | 'rbracket'
  | 'colon' | 'comma'
  | 'string' | 'number' | 'true' | 'false' | 'null' | 'eof';

export interface Token {
  type: TokenType;
  /** For string: decoded value. For number: raw text. */
  value?: string;
  position: Position;
}

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  let col = 1;

  const pos = (): Position => ({ line, column: col, offset: i });

  const advance = (): string => {
    const ch = input[i];
    i++;
    if (ch === '\n') { line++; col = 1; } else { col++; }
    return ch;
  };

  const isDigit = (c: string) => c >= '0' && c <= '9';

  while (i < input.length) {
    const ch = input[i];

    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      advance();
      continue;
    }

    const start = pos();

    switch (ch) {
      case '{': advance(); tokens.push({ type: 'lbrace', position: start }); continue;
      case '}': advance(); tokens.push({ type: 'rbrace', position: start }); continue;
      case '[': advance(); tokens.push({ type: 'lbracket', position: start }); continue;
      case ']': advance(); tokens.push({ type: 'rbracket', position: start }); continue;
      case ':': advance(); tokens.push({ type: 'colon', position: start }); continue;
      case ',': advance(); tokens.push({ type: 'comma', position: start }); continue;
    }

    if (ch === '"') {
      tokens.push(readString(start));
      continue;
    }

    if (ch === '-' || isDigit(ch)) {
      tokens.push(readNumber(start));
      continue;
    }

    if (ch === 't' || ch === 'f' || ch === 'n') {
      tokens.push(readKeyword(start));
      continue;
    }

    throw new JsonSyntaxError(`Unexpected character ${JSON.stringify(ch)}`, start);
  }

  tokens.push({ type: 'eof', position: pos() });
  return tokens;

  function readString(start: Position): Token {
    advance(); // opening quote
    let result = '';
    while (true) {
      if (i >= input.length) {
        throw new JsonSyntaxError('Unterminated string', pos());
      }
      const c = input[i];
      if (c === '"') { advance(); break; }
      if (c === '\\') {
        advance();
        const esc = input[i];
        if (esc === undefined) throw new JsonSyntaxError('Unterminated escape sequence', pos());
        switch (esc) {
          case '"': result += '"'; advance(); break;
          case '\\': result += '\\'; advance(); break;
          case '/': result += '/'; advance(); break;
          case 'b': result += '\b'; advance(); break;
          case 'f': result += '\f'; advance(); break;
          case 'n': result += '\n'; advance(); break;
          case 'r': result += '\r'; advance(); break;
          case 't': result += '\t'; advance(); break;
          case 'u': {
            advance();
            let hex = '';
            for (let k = 0; k < 4; k++) {
              const h = input[i];
              if (h === undefined || !/[0-9a-fA-F]/.test(h)) {
                throw new JsonSyntaxError('Invalid unicode escape', pos());
              }
              hex += h; advance();
            }
            result += String.fromCharCode(parseInt(hex, 16));
            break;
          }
          default:
            throw new JsonSyntaxError(`Invalid escape character ${JSON.stringify(esc)}`, pos());
        }
        continue;
      }
      if (c === '\n') throw new JsonSyntaxError('Unterminated string', pos());
      result += c;
      advance();
    }
    return { type: 'string', value: result, position: start };
  }

  function readNumber(start: Position): Token {
    let raw = '';
    if (input[i] === '-') { raw += advance(); }
    if (input[i] === '0') {
      raw += advance();
    } else if (isDigit(input[i])) {
      while (isDigit(input[i])) raw += advance();
    } else {
      throw new JsonSyntaxError('Invalid number', pos());
    }
    if (input[i] === '.') {
      raw += advance();
      if (!isDigit(input[i])) throw new JsonSyntaxError('Invalid number: expected digit after decimal point', pos());
      while (isDigit(input[i])) raw += advance();
    }
    if (input[i] === 'e' || input[i] === 'E') {
      raw += advance();
      if (input[i] === '+' || input[i] === '-') raw += advance();
      if (!isDigit(input[i])) throw new JsonSyntaxError('Invalid number: expected digit in exponent', pos());
      while (isDigit(input[i])) raw += advance();
    }
    return { type: 'number', value: raw, position: start };
  }

  function readKeyword(start: Position): Token {
    const literals: Array<[string, TokenType]> = [
      ['true', 'true'], ['false', 'false'], ['null', 'null'],
    ];
    for (const [word, type] of literals) {
      if (input.startsWith(word, i)) {
        for (let k = 0; k < word.length; k++) advance();
        return { type, position: start };
      }
    }
    throw new JsonSyntaxError('Invalid literal', start);
  }
}
