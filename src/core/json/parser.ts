import { JsonValue, JsonSyntaxError } from './types';
import { tokenize, Token, TokenType } from './lexer';

export function parse(input: string): JsonValue {
  const tokens = tokenize(input);
  let pos = 0;

  const peek = (): Token => tokens[pos];
  const next = (): Token => tokens[pos++];

  function expect(type: TokenType): Token {
    const t = peek();
    if (t.type !== type) {
      throw new JsonSyntaxError(`Expected ${describe(type)} but found ${describe(t.type)}`, t.position);
    }
    return next();
  }

  function parseValue(): JsonValue {
    const t = peek();
    switch (t.type) {
      case 'lbrace': return parseObject();
      case 'lbracket': return parseArray();
      case 'string': next(); return { kind: 'string', value: t.value! };
      case 'number': next(); return { kind: 'number', value: Number(t.value!), raw: t.value! };
      case 'true': next(); return { kind: 'boolean', value: true };
      case 'false': next(); return { kind: 'boolean', value: false };
      case 'null': next(); return { kind: 'null' };
      default:
        throw new JsonSyntaxError(`Unexpected ${describe(t.type)}`, t.position);
    }
  }

  function parseObject(): JsonValue {
    expect('lbrace');
    const entries: Array<{ key: string; value: JsonValue }> = [];
    if (peek().type === 'rbrace') { next(); return { kind: 'object', entries }; }
    while (true) {
      const keyTok = expect('string');
      expect('colon');
      const value = parseValue();
      entries.push({ key: keyTok.value!, value });
      const t = peek();
      if (t.type === 'comma') { next(); continue; }
      if (t.type === 'rbrace') { next(); break; }
      throw new JsonSyntaxError(`Expected ',' or '}' but found ${describe(t.type)}`, t.position);
    }
    return { kind: 'object', entries };
  }

  function parseArray(): JsonValue {
    expect('lbracket');
    const items: JsonValue[] = [];
    if (peek().type === 'rbracket') { next(); return { kind: 'array', items }; }
    while (true) {
      items.push(parseValue());
      const t = peek();
      if (t.type === 'comma') { next(); continue; }
      if (t.type === 'rbracket') { next(); break; }
      throw new JsonSyntaxError(`Expected ',' or ']' but found ${describe(t.type)}`, t.position);
    }
    return { kind: 'array', items };
  }

  const root = parseValue();
  const trailing = peek();
  if (trailing.type !== 'eof') {
    throw new JsonSyntaxError(`Unexpected ${describe(trailing.type)} after JSON value`, trailing.position);
  }
  return root;
}

function describe(type: TokenType): string {
  const map: Record<TokenType, string> = {
    lbrace: "'{'", rbrace: "'}'", lbracket: "'['", rbracket: "']'",
    colon: "':'", comma: "','", string: 'string', number: 'number',
    true: "'true'", false: "'false'", null: "'null'", eof: 'end of input',
  };
  return map[type];
}
