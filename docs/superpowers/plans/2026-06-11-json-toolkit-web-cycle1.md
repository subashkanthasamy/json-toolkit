# JSON Toolkit (Web) — Cycle 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a buildable, runnable React + TypeScript + Vite app shell with a fully working JSON Formatter + Validator (pretty-print, minify, validate with line/column errors, copy/share/clear, word-wrap, theming).

**Architecture:** Pure-TypeScript JSON engine (lexer + recursive-descent parser) in `src/core/json`, framework-free and exhaustively unit-tested. A `useFormatter` hook acts as the "ViewModel" (single source of truth); `FormatterPage` is presentation-only. Theme via React context persisted to `localStorage`. Fully client-side static site.

**Tech Stack:** React 18, TypeScript, Vite, React Router, Vitest, React Testing Library, jsdom.

---

## File Structure

```
json-toolkit/
├── index.html                         # Vite entry HTML
├── package.json                       # deps + scripts
├── tsconfig.json / tsconfig.node.json # TS config
├── vite.config.ts                     # Vite + Vitest config
├── vitest.setup.ts                    # jest-dom matchers
├── README.md
└── src/
    ├── main.tsx                       # React root render
    ├── App.tsx                        # ThemeProvider + Router + layout
    ├── index.css                      # CSS reset + theme variables
    ├── core/json/
    │   ├── types.ts                   # Position, JsonError, ValidationResult, JsonValue
    │   ├── lexer.ts                   # tokenizer with line/col tracking
    │   ├── parser.ts                  # recursive-descent parser → AST
    │   ├── formatter.ts               # prettyPrint() / minify()
    │   ├── validator.ts               # validate() → ValidationResult
    │   ├── index.ts                   # public barrel
    │   └── __tests__/
    │       ├── validator.test.ts
    │       └── formatter.test.ts
    ├── lib/
    │   └── clipboard.ts               # copyToClipboard, shareText
    ├── theme/
    │   └── ThemeProvider.tsx          # context: light|dark|system, localStorage
    ├── components/
    │   ├── Header.tsx                 # app header + theme toggle
    │   ├── StatusChip.tsx             # valid/invalid/neutral chip
    │   └── ThemeToggle.tsx
    └── features/formatter/
        ├── useFormatter.ts            # state + actions ("ViewModel")
        ├── FormatterPage.tsx          # presentation
        └── __tests__/
            ├── useFormatter.test.ts
            └── FormatterPage.test.tsx
```

---

## Task 1: Scaffold the project (build tooling)

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.setup.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "json-toolkit",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.5.0",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "jsdom": "^25.0.0",
    "typescript": "^5.5.4",
    "vite": "^5.4.6",
    "vitest": "^2.1.1"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "vitest.setup.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create `vite.config.ts`** (Vite + Vitest combined config)

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: false,
  },
});
```

- [ ] **Step 5: Create `vitest.setup.ts`**

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 6: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>JSON Toolkit</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Create `src/index.css`** (reset + theme variables; light is default, `[data-theme="dark"]` overrides)

```css
:root {
  --bg: #f6f7f9;
  --surface: #ffffff;
  --border: #d8dce0;
  --text: #1a1d21;
  --text-muted: #5a626b;
  --primary: #2563eb;
  --primary-text: #ffffff;
  --ok-bg: #e7f6ec; --ok-text: #1a7f37; --ok-border: #9bdcae;
  --err-bg: #fdecec; --err-text: #b42318; --err-border: #f3b4ad;
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
}
[data-theme="dark"] {
  --bg: #0f1115;
  --surface: #181b21;
  --border: #2a2f37;
  --text: #e6e9ed;
  --text-muted: #9aa3ad;
  --primary: #3b82f6;
  --primary-text: #ffffff;
  --ok-bg: #11271a; --ok-text: #4ade80; --ok-border: #225733;
  --err-bg: #2a1414; --err-text: #f87171; --err-border: #5c2727;
}
* { box-sizing: border-box; }
html, body, #root { height: 100%; margin: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
}
```

- [ ] **Step 8: Create `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 9: Create a minimal `src/App.tsx`** (placeholder; fleshed out in Task 7)

```tsx
export default function App() {
  return <div>JSON Toolkit</div>;
}
```

- [ ] **Step 10: Install and verify build tooling**

Run: `npm install`
Then: `npm run build`
Expected: TypeScript compiles and Vite produces a `dist/` bundle with no errors.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold React + TypeScript + Vite project"
```

---

## Task 2: JSON engine — types

**Files:**
- Create: `src/core/json/types.ts`

- [ ] **Step 1: Define the core types**

```ts
/** 1-based line and column; 0-based byte offset into the input string. */
export interface Position {
  line: number;
  column: number;
  offset: number;
}

export interface JsonError {
  message: string;
  position: Position;
}

/** Thrown by the lexer/parser; carries a position for error reporting. */
export class JsonSyntaxError extends Error {
  position: Position;
  constructor(message: string, position: Position) {
    super(message);
    this.name = 'JsonSyntaxError';
    this.position = position;
  }
}

export type JsonValue =
  | { kind: 'string'; value: string }
  | { kind: 'number'; value: number; raw: string }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'null' }
  | { kind: 'array'; items: JsonValue[] }
  | { kind: 'object'; entries: Array<{ key: string; value: JsonValue }> };

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: JsonError };
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc -b`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(json): add core engine types"
```

---

## Task 3: JSON engine — lexer

**Files:**
- Create: `src/core/json/lexer.ts`

- [ ] **Step 1: Implement the lexer**

```ts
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
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc -b`
Expected: no errors. (Behavior is verified via the validator/formatter tests in Tasks 5–6.)

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(json): add tokenizer with line/column tracking"
```

---

## Task 4: JSON engine — parser

**Files:**
- Create: `src/core/json/parser.ts`

- [ ] **Step 1: Implement the recursive-descent parser**

```ts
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
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc -b`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(json): add recursive-descent parser"
```

---

## Task 5: JSON engine — validator (TDD)

**Files:**
- Create: `src/core/json/validator.ts`, `src/core/json/index.ts`
- Test: `src/core/json/__tests__/validator.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { validate } from '../validator';

describe('validate', () => {
  it('accepts a valid object', () => {
    expect(validate('{"a":1}')).toEqual({ valid: true });
  });

  it('accepts nested structures, arrays, and all primitives', () => {
    const json = '{"a":[1,-2,3.5,1e3,true,false,null,"x"],"b":{"c":"\\u0041"}}';
    expect(validate(json)).toEqual({ valid: true });
  });

  it('reports a trailing comma with position', () => {
    const result = validate('{"a":1,}');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.position.line).toBe(1);
      expect(result.error.position.column).toBe(8); // the '}'
      expect(result.error.message).toMatch(/string/);
    }
  });

  it('reports an unclosed brace at end of input', () => {
    const result = validate('{"a":1');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.message).toMatch(/',' or '}'/);
    }
  });

  it('reports line/column on a multi-line error', () => {
    const result = validate('{\n  "a": 1\n  "b": 2\n}');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.position.line).toBe(3);
      expect(result.error.position.column).toBe(3); // the '"b"'
    }
  });

  it('reports an unterminated string', () => {
    const result = validate('{"a":"oops}');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error.message).toMatch(/Unterminated string/);
  });

  it('rejects trailing content after a value', () => {
    const result = validate('{} junk');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error.message).toMatch(/after JSON value|Invalid literal/);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/core/json/__tests__/validator.test.ts`
Expected: FAIL — `validate` not found / module missing.

- [ ] **Step 3: Implement `src/core/json/validator.ts`**

```ts
import { ValidationResult, JsonSyntaxError } from './types';
import { parse } from './parser';

export function validate(input: string): ValidationResult {
  try {
    parse(input);
    return { valid: true };
  } catch (e) {
    if (e instanceof JsonSyntaxError) {
      return { valid: false, error: { message: e.message, position: e.position } };
    }
    throw e;
  }
}
```

- [ ] **Step 4: Create the barrel `src/core/json/index.ts`**

```ts
export { validate } from './validator';
export { prettyPrint, minify } from './formatter';
export type { Position, JsonError, ValidationResult, JsonValue } from './types';
export { JsonSyntaxError } from './types';
```

> Note: `./formatter` is created in Task 6. If running Task 5 standalone, temporarily omit the formatter export line, then restore it in Task 6.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/core/json/__tests__/validator.test.ts`
Expected: PASS (all 7 tests).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(json): add validator with line/column error reporting"
```

---

## Task 6: JSON engine — formatter (TDD)

**Files:**
- Create: `src/core/json/formatter.ts`
- Test: `src/core/json/__tests__/formatter.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { prettyPrint, minify } from '../formatter';
import { JsonSyntaxError } from '../types';

describe('prettyPrint', () => {
  it('pretty-prints with 2-space indent by default', () => {
    expect(prettyPrint('{"a":1,"b":[2,3]}')).toBe(
      '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}',
    );
  });

  it('renders empty object and array compactly', () => {
    expect(prettyPrint('{"a":{},"b":[]}')).toBe('{\n  "a": {},\n  "b": []\n}');
  });

  it('supports a custom indent width', () => {
    expect(prettyPrint('{"a":1}', 4)).toBe('{\n    "a": 1\n}');
  });

  it('preserves number formatting and escapes strings', () => {
    expect(prettyPrint('{"n":1e3,"s":"a\\"b"}')).toBe('{\n  "n": 1e3,\n  "s": "a\\"b"\n}');
  });

  it('throws JsonSyntaxError on invalid input', () => {
    expect(() => prettyPrint('{bad}')).toThrow(JsonSyntaxError);
  });
});

describe('minify', () => {
  it('removes all insignificant whitespace', () => {
    expect(minify('{\n  "a": 1,\n  "b": [2, 3]\n}')).toBe('{"a":1,"b":[2,3]}');
  });

  it('is idempotent with prettyPrint (round-trip)', () => {
    const src = '{"x":[1,{"y":true,"z":null}],"w":"hi"}';
    expect(minify(prettyPrint(src))).toBe(src);
  });

  it('throws JsonSyntaxError on invalid input', () => {
    expect(() => minify('[1,2,')).toThrow(JsonSyntaxError);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/core/json/__tests__/formatter.test.ts`
Expected: FAIL — module `../formatter` not found.

- [ ] **Step 3: Implement `src/core/json/formatter.ts`**

```ts
import { JsonValue } from './types';
import { parse } from './parser';

function escapeString(s: string): string {
  let out = '"';
  for (const ch of s) {
    switch (ch) {
      case '"': out += '\\"'; break;
      case '\\': out += '\\\\'; break;
      case '\b': out += '\\b'; break;
      case '\f': out += '\\f'; break;
      case '\n': out += '\\n'; break;
      case '\r': out += '\\r'; break;
      case '\t': out += '\\t'; break;
      default:
        if (ch < ' ') {
          out += '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
        } else {
          out += ch;
        }
    }
  }
  return out + '"';
}

function render(node: JsonValue, indent: number, level: number): string {
  const pad = indent > 0 ? ' '.repeat(indent * (level + 1)) : '';
  const padEnd = indent > 0 ? ' '.repeat(indent * level) : '';
  const nl = indent > 0 ? '\n' : '';
  const sep = indent > 0 ? ': ' : ':';

  switch (node.kind) {
    case 'string': return escapeString(node.value);
    case 'number': return node.raw;
    case 'boolean': return node.value ? 'true' : 'false';
    case 'null': return 'null';
    case 'array': {
      if (node.items.length === 0) return '[]';
      const body = node.items.map((it) => pad + render(it, indent, level + 1)).join(',' + nl);
      return '[' + nl + body + nl + padEnd + ']';
    }
    case 'object': {
      if (node.entries.length === 0) return '{}';
      const body = node.entries
        .map((e) => pad + escapeString(e.key) + sep + render(e.value, indent, level + 1))
        .join(',' + nl);
      return '{' + nl + body + nl + padEnd + '}';
    }
  }
}

export function prettyPrint(input: string, indent: number = 2): string {
  return render(parse(input), indent, 0);
}

export function minify(input: string): string {
  return render(parse(input), 0, 0);
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/core/json/__tests__/formatter.test.ts`
Expected: PASS (all 8 tests).

- [ ] **Step 5: Ensure the barrel exports the formatter** (restore line if omitted in Task 5)

Confirm `src/core/json/index.ts` contains:
```ts
export { prettyPrint, minify } from './formatter';
```

- [ ] **Step 6: Run the full engine test suite**

Run: `npx vitest run src/core/json`
Expected: PASS (validator + formatter).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(json): add prettyPrint and minify"
```

---

## Task 7: App shell — theme, header, routing

**Files:**
- Create: `src/theme/ThemeProvider.tsx`, `src/components/ThemeToggle.tsx`, `src/components/Header.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement `src/theme/ThemeProvider.tsx`**

```tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
const STORAGE_KEY = 'json-toolkit-theme';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolve(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(
    () => (localStorage.getItem(STORAGE_KEY) as ThemeMode) || 'system',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolve(mode));
  }, [mode]);

  const setMode = (m: ThemeMode) => {
    localStorage.setItem(STORAGE_KEY, m);
    setModeState(m);
  };

  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
```

- [ ] **Step 2: Implement `src/components/ThemeToggle.tsx`**

```tsx
import { useTheme, ThemeMode } from '../theme/ThemeProvider';

const MODES: ThemeMode[] = ['light', 'dark', 'system'];

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <select
      aria-label="Theme"
      value={mode}
      onChange={(e) => setMode(e.target.value as ThemeMode)}
      style={{
        background: 'var(--surface)', color: 'var(--text)',
        border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px',
      }}
    >
      {MODES.map((m) => (
        <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>
      ))}
    </select>
  );
}
```

- [ ] **Step 3: Implement `src/components/Header.tsx`**

```tsx
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px', borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
      }}
    >
      <h1 style={{ fontSize: 18, margin: 0 }}>JSON Toolkit</h1>
      <ThemeToggle />
    </header>
  );
}
```

- [ ] **Step 4: Replace `src/App.tsx`** with the full shell + router

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { Header } from './components/Header';
import { FormatterPage } from './features/formatter/FormatterPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Header />
          <main style={{ flex: 1, minHeight: 0 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/formatter" replace />} />
              <Route path="/formatter" element={<FormatterPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
```

> Note: `FormatterPage` is created in Task 9. This file will not compile until then — that is expected; build verification happens at the end of Task 9.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(app): add theme provider, header, and routing shell"
```

---

## Task 8: Clipboard/share lib + StatusChip + useFormatter hook (TDD)

**Files:**
- Create: `src/lib/clipboard.ts`, `src/components/StatusChip.tsx`, `src/features/formatter/useFormatter.ts`
- Test: `src/features/formatter/__tests__/useFormatter.test.ts`

- [ ] **Step 1: Implement `src/lib/clipboard.ts`**

```ts
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Uses Web Share API when available; falls back to clipboard. Returns true on success. */
export async function shareText(text: string): Promise<boolean> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return true;
    } catch {
      return false;
    }
  }
  return copyToClipboard(text);
}
```

- [ ] **Step 2: Implement `src/components/StatusChip.tsx`**

```tsx
import { ValidationResult } from '../core/json';

export function StatusChip({ result }: { result: ValidationResult | null }) {
  let bg = 'var(--surface)', border = 'var(--border)', color = 'var(--text-muted)';
  let label = 'Enter JSON to begin';

  if (result?.valid === true) {
    bg = 'var(--ok-bg)'; border = 'var(--ok-border)'; color = 'var(--ok-text)';
    label = 'Valid JSON';
  } else if (result?.valid === false) {
    bg = 'var(--err-bg)'; border = 'var(--err-border)'; color = 'var(--err-text)';
    const p = result.error.position;
    label = `Line ${p.line}, Col ${p.column}: ${result.error.message}`;
  }

  return (
    <span
      role="status"
      style={{
        display: 'inline-block', padding: '4px 10px', borderRadius: 6,
        background: bg, border: `1px solid ${border}`, color, fontSize: 13,
      }}
    >
      {label}
    </span>
  );
}
```

- [ ] **Step 3: Write the failing hook tests**

```ts
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormatter } from '../useFormatter';

describe('useFormatter', () => {
  it('formats valid input', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.format());
    expect(result.current.state.output).toBe('{\n  "a": 1\n}');
    expect(result.current.state.validation).toEqual({ valid: true });
  });

  it('minifies valid input', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{\n  "a": 1\n}'));
    act(() => result.current.minify());
    expect(result.current.state.output).toBe('{"a":1}');
  });

  it('validate sets an error result and leaves output empty', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1,}'));
    act(() => result.current.validate());
    expect(result.current.state.validation?.valid).toBe(false);
    expect(result.current.state.output).toBe('');
  });

  it('format on invalid input shows error, no throw, empty output', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{bad}'));
    act(() => result.current.format());
    expect(result.current.state.validation?.valid).toBe(false);
    expect(result.current.state.output).toBe('');
  });

  it('clear resets input, output, and validation', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.format());
    act(() => result.current.clear());
    expect(result.current.state.input).toBe('');
    expect(result.current.state.output).toBe('');
    expect(result.current.state.validation).toBeNull();
  });

  it('toggleWordWrap flips the flag', () => {
    const { result } = renderHook(() => useFormatter());
    const before = result.current.state.wordWrap;
    act(() => result.current.toggleWordWrap());
    expect(result.current.state.wordWrap).toBe(!before);
  });
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npx vitest run src/features/formatter/__tests__/useFormatter.test.ts`
Expected: FAIL — `useFormatter` not found.

- [ ] **Step 5: Implement `src/features/formatter/useFormatter.ts`**

```ts
import { useState, useCallback } from 'react';
import { prettyPrint, minify, validate, ValidationResult, JsonSyntaxError } from '../../core/json';

export interface FormatterState {
  input: string;
  output: string;
  validation: ValidationResult | null;
  wordWrap: boolean;
}

const initialState: FormatterState = {
  input: '',
  output: '',
  validation: null,
  wordWrap: true,
};

export function useFormatter() {
  const [state, setState] = useState<FormatterState>(initialState);

  const setInput = useCallback((input: string) => {
    setState((s) => ({ ...s, input }));
  }, []);

  const runTransform = useCallback((fn: (input: string) => string) => {
    setState((s) => {
      if (s.input.trim() === '') {
        return { ...s, output: '', validation: null };
      }
      try {
        const output = fn(s.input);
        return { ...s, output, validation: { valid: true } };
      } catch (e) {
        if (e instanceof JsonSyntaxError) {
          return {
            ...s,
            output: '',
            validation: { valid: false, error: { message: e.message, position: e.position } },
          };
        }
        throw e;
      }
    });
  }, []);

  const format = useCallback(() => runTransform((input) => prettyPrint(input, 2)), [runTransform]);
  const minifyAction = useCallback(() => runTransform((input) => minify(input)), [runTransform]);

  const validateAction = useCallback(() => {
    setState((s) => ({
      ...s,
      output: '',
      validation: s.input.trim() === '' ? null : validate(s.input),
    }));
  }, []);

  const clear = useCallback(() => setState(initialState), []);
  const toggleWordWrap = useCallback(() => setState((s) => ({ ...s, wordWrap: !s.wordWrap })), []);

  return {
    state,
    setInput,
    format,
    minify: minifyAction,
    validate: validateAction,
    clear,
    toggleWordWrap,
  };
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run src/features/formatter/__tests__/useFormatter.test.ts`
Expected: PASS (all 6 tests).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(formatter): add clipboard lib, StatusChip, and useFormatter hook"
```

---

## Task 9: FormatterPage UI + smoke test (TDD)

**Files:**
- Create: `src/features/formatter/FormatterPage.tsx`
- Test: `src/features/formatter/__tests__/FormatterPage.test.tsx`

- [ ] **Step 1: Write the failing smoke test**

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FormatterPage } from '../FormatterPage';

describe('FormatterPage', () => {
  it('formats input when Format is clicked', () => {
    render(<FormatterPage />);
    const input = screen.getByLabelText('JSON input') as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: '{"a":1}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Format' }));
    expect(screen.getByLabelText('Formatted output')).toHaveValue('{\n  "a": 1\n}');
    expect(screen.getByRole('status')).toHaveTextContent('Valid JSON');
  });

  it('shows an error chip for invalid input', () => {
    render(<FormatterPage />);
    const input = screen.getByLabelText('JSON input') as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: '{"a":1,}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Line 1, Col 8/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/formatter/__tests__/FormatterPage.test.tsx`
Expected: FAIL — `FormatterPage` not found.

- [ ] **Step 3: Implement `src/features/formatter/FormatterPage.tsx`**

```tsx
import { useFormatter } from './useFormatter';
import { StatusChip } from '../../components/StatusChip';
import { copyToClipboard, shareText } from '../../lib/clipboard';

const btn: React.CSSProperties = {
  padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border)',
  background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontSize: 14,
};
const primaryBtn: React.CSSProperties = {
  ...btn, background: 'var(--primary)', color: 'var(--primary-text)', borderColor: 'var(--primary)',
};
const area = (wrap: boolean): React.CSSProperties => ({
  width: '100%', height: '100%', resize: 'none', padding: 12,
  fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5,
  background: 'var(--surface)', color: 'var(--text)',
  border: '1px solid var(--border)', borderRadius: 8,
  whiteSpace: wrap ? 'pre-wrap' : 'pre', overflowWrap: wrap ? 'anywhere' : 'normal',
});

export function FormatterPage() {
  const { state, setInput, format, minify, validate, clear, toggleWordWrap } = useFormatter();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button style={primaryBtn} onClick={format}>Format</button>
        <button style={btn} onClick={minify}>Minify</button>
        <button style={btn} onClick={validate}>Validate</button>
        <button style={btn} onClick={clear}>Clear</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginLeft: 8 }}>
          <input type="checkbox" checked={state.wordWrap} onChange={toggleWordWrap} />
          Word wrap
        </label>
        <div style={{ marginLeft: 'auto' }}>
          <StatusChip result={state.validation} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Input</span>
          <textarea
            aria-label="JSON input"
            spellCheck={false}
            value={state.input}
            onChange={(e) => setInput(e.target.value)}
            style={area(state.wordWrap)}
            placeholder='{ "paste": "your JSON here" }'
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Output</span>
            <button style={{ ...btn, padding: '2px 10px', fontSize: 12 }}
                    onClick={() => copyToClipboard(state.output)}
                    disabled={!state.output}>Copy</button>
            <button style={{ ...btn, padding: '2px 10px', fontSize: 12 }}
                    onClick={() => shareText(state.output)}
                    disabled={!state.output}>Share</button>
          </div>
          <textarea
            aria-label="Formatted output"
            readOnly
            value={state.output}
            style={area(state.wordWrap)}
          />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/formatter/__tests__/FormatterPage.test.tsx`
Expected: PASS (both tests).

- [ ] **Step 5: Run the full test suite**

Run: `npm run test`
Expected: PASS — all engine, hook, and UI tests green.

- [ ] **Step 6: Verify the production build**

Run: `npm run build`
Expected: `tsc -b` passes with no type errors and Vite emits `dist/`.

- [ ] **Step 7: Manual smoke (optional)**

Run: `npm run dev`, open the URL, paste JSON, click Format/Minify/Validate, toggle theme and word-wrap, test Copy.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(formatter): add FormatterPage UI and smoke tests"
```

---

## Task 10: README + final verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write `README.md`**

````markdown
# JSON Toolkit

A fully client-side JSON Formatter, Validator, and Developer Toolkit. Built with React +
TypeScript + Vite. All processing happens in your browser — JSON is never uploaded.

## Status

**Cycle 1 (current):** JSON Formatter + Validator.
- Pretty-print, minify, validate with exact line/column error reporting
- Copy, share, clear, word-wrap toggle
- Light / dark / system theme (persisted)

### Roadmap (planned slices)
Editor + syntax highlighting · Tree viewer · Converters (Kotlin/Java/Dart/TS/Swift/C#/
YAML/XML/CSV + reverse) · REST API tester · Schema tools · Compare/merge · File management ·
History (IndexedDB) · Dev tools (JWT/Base64/URL/timestamp/UUID/mock) · AI features ·
Settings · Analytics.

## Getting started

```bash
npm install
npm run dev      # start dev server
npm run build    # type-check + production build to dist/
npm run test     # run the test suite (Vitest)
```

## Architecture

- `src/core/json/` — dependency-free JSON engine (lexer, parser, formatter, validator).
  Pure TypeScript, exhaustively unit-tested. Reused by every feature.
- `src/features/<name>/` — one folder per feature. A `use<Feature>` hook holds state
  (the "ViewModel"); the page component is presentation-only.
- `src/theme/`, `src/components/`, `src/lib/` — shared concerns.

## Testing

Vitest + React Testing Library (jsdom). Run `npm run test`. The JSON engine has the
deepest coverage (valid/invalid fixtures with asserted error positions, round-trip checks).
````

- [ ] **Step 2: Final full verification**

Run: `npm run test && npm run build`
Expected: all tests pass; build succeeds.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "docs: add README with setup, architecture, and roadmap"
```

---

## Self-Review Notes

- **Spec coverage:** Formatter (pretty/minify/validate/copy/share/clear/word-wrap) → Tasks 6, 8, 9. Validator with line/col → Tasks 3–5. Theme light/dark/system → Task 7. App shell/routing → Task 7. Testing (unit + hook + UI) → Tasks 5, 6, 8, 9. README → Task 10. All Cycle-1 spec items mapped.
- **Type consistency:** `ValidationResult`, `JsonError`, `Position`, `JsonSyntaxError`, `JsonValue` defined in Task 2 and used consistently in Tasks 3–9. Public API (`validate`, `prettyPrint`, `minify`) matches the spec and the barrel in Task 5/6.
- **Build-order caveat (documented inline):** `App.tsx` (Task 7) and the barrel formatter export (Task 5) reference modules created in later tasks; notes in those tasks explain that full build verification lands at the end of Task 9.
- **Deferred items** are explicitly out of scope and listed in the README roadmap.
```
