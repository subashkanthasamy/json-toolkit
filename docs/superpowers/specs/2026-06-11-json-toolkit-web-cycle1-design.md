# JSON Toolkit (Web) — Cycle 1: Foundation + Formatter/Validator

**Date:** 2026-06-11
**Status:** Approved (design)

## Context

The broader goal is a production-grade, client-side **JSON Formatter, Validator, and
Developer Toolkit** web application. The full product spans ~18 feature areas (formatter,
editor, tree viewer, validator, converters, REST API tester, schema tools, compare, file
management, history, productivity tools, dev tools like JWT/Base64, AI features, settings,
analytics).

That scope is too large for a single implementation pass. We build it **for real, in
vertical slices** — each slice compiles, runs, and is tested end-to-end. This document
specifies **Cycle 1** only.

- **Stack:** React + TypeScript + Vite
- **Deployment:** Fully client-side static site. JSON never leaves the browser
  (satisfies the "offline processing / no data upload" requirement).
- **AI features:** Deferred entirely to a later cycle.

## Cycle 1 Scope

Deliver a buildable, runnable app shell plus a fully working **JSON Formatter + Validator**:

- Pretty-print JSON
- Minify JSON
- Validate JSON with **exact line + column + offset** error reporting
- Copy formatted output, Share output, Clear input/output
- Word-wrap toggle
- App shell: header, routing, light/dark/system theme (persisted)

### Explicitly deferred (not dropped) to later cycles

CodeMirror editor + syntax highlighting; tree viewer; converters (Kotlin/Java/Dart/TS/
Swift/C#/YAML/XML/CSV and reverse); REST API tester; schema generate/validate; compare/
merge; file management; history (IndexedDB); productivity (snippets/templates); dev tools
(JWT/Base64/URL/timestamp/UUID/mock); AI features; 50MB+ streaming; encryption; analytics
dashboard.

## Project Structure

```
json-toolkit/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── src/
    ├── main.tsx                  # app entry
    ├── App.tsx                   # router + layout shell
    ├── core/json/                # JSON engine — pure TS, framework-free
    │   ├── lexer.ts              # tokenizer with line/col tracking
    │   ├── parser.ts             # recursive-descent parser
    │   ├── formatter.ts          # prettyPrint() / minify()
    │   ├── validator.ts          # validate() → ValidationResult
    │   └── types.ts
    ├── components/               # shared UI (Button, Panel, ThemeToggle, StatusChip…)
    ├── features/formatter/       # FormatterPage, useFormatter hook
    ├── theme/                    # design tokens, ThemeProvider (light/dark/system)
    └── lib/                      # clipboard, share, file helpers
```

Later slices add `features/<name>/` siblings. `core/json` is shared infrastructure.

## The JSON Engine (`src/core/json`)

A small, dependency-free lexer + recursive-descent parser written in pure TypeScript.

**Rationale:** `JSON.parse` gives, at best, a single character offset and
browser-inconsistent messages. The spec requires errors with **line and column number**.
A hand-written engine gives full control over error positions, formatting, and is trivially
unit-testable and reusable by every later feature.

### Public API (`core/json/types.ts` + barrel `index.ts`)

```ts
interface Position { line: number; column: number; offset: number; }      // 1-based line/col, 0-based offset
interface JsonError { message: string; position: Position; }
type ValidationResult =
  | { valid: true }
  | { valid: false; error: JsonError };

function validate(input: string): ValidationResult;
function prettyPrint(input: string, indent?: number): string;  // default indent = 2; throws JsonError on invalid
function minify(input: string): string;                        // throws JsonError on invalid
```

- `validate` never throws — it returns the result. UI uses this for the status chip.
- `prettyPrint` / `minify` parse then re-serialize from the parsed value (canonical output,
  not string munging). They throw a typed `JsonError`; callers validate first or catch.
- Spec compliance: reject trailing commas, comments, single quotes, unquoted keys. Standard
  JSON only (RFC 8259). Numbers preserved as written where lossless; we serialize via the
  parsed AST.

### Modules

- `lexer.ts` — produces tokens (`{`, `}`, `[`, `]`, `:`, `,`, string, number, `true`,
  `false`, `null`, EOF), each carrying a `Position`. Tracks line/column as it scans,
  incrementing line on `\n`.
- `parser.ts` — recursive descent over tokens → JSON value AST; throws `JsonError` with the
  offending token's position and a clear message (e.g. `Expected ',' or '}' but found ']'`).
- `formatter.ts` — `prettyPrint`/`minify` serialize the AST.
- `validator.ts` — wraps lex+parse in try/catch → `ValidationResult`.

## State & Architecture

Client-side analog of MVVM / Clean layering:

- **`core/json`** = domain logic (pure, no React, no DOM).
- **`useFormatter` hook** = the "ViewModel". Holds one state object and exposes actions.
  Single source of truth for the page.

```ts
interface FormatterState {
  input: string;
  output: string;
  validation: ValidationResult | null;  // null = not yet run
  wordWrap: boolean;
}
// actions: setInput, format, minify, validate, clear, toggleWordWrap
```

- **`FormatterPage`** = presentation only; renders state and dispatches actions.
- **Theme** = a small React context (`ThemeProvider`) with mode `light | dark | system`,
  persisted to `localStorage`, applied via a `data-theme` attribute + CSS variables.
- No global store this cycle (local hook suffices). **Zustand** introduced in a later cycle
  when cross-page state appears.

## Screen: Formatter Page

- Input `<textarea>` (monospace).
- Action bar: **Format**, **Minify**, **Validate**, **Clear**.
- Output panel (read-only), respecting the word-wrap toggle.
- Validation **StatusChip**: green "Valid JSON"; red "Line X, Col Y: <message>".
- Output actions: **Copy** (Clipboard API), **Share** (Web Share API with clipboard
  fallback).
- **Word-wrap** toggle.
- App shell: header with title + theme toggle; React Router set up so future pages slot in.

Material-3-like visual language is approximated with custom CSS variables + tokens (no
heavyweight component lib this cycle).

## Error Handling

- Invalid input on **Validate** → red StatusChip with position + message; output untouched.
- Invalid input on **Format/Minify** → engine throws `JsonError`; hook catches, sets a
  failed `ValidationResult`, shows the chip, leaves output empty. No uncaught exceptions.
- Empty input → chip shows a neutral "Enter JSON to begin" state; actions are no-ops.
- Clipboard/Share unavailable → graceful fallback (copy) / hidden or disabled (share).

## Testing

- **Vitest** unit tests for `core/json`:
  - valid fixtures (objects, arrays, nesting, unicode escapes, numbers incl. exponents,
    negative, `true/false/null`).
  - invalid fixtures with **asserted line/column/offset** (trailing comma, unclosed brace,
    bad token, unterminated string, leading zero).
  - `prettyPrint`/`minify` round-trip and idempotency checks.
- **useFormatter** hook test (React Testing Library): format/minify/validate/clear flows,
  invalid-input flow.
- One **FormatterPage** smoke test: renders, type → Format → output appears.

## Definition of Done (Cycle 1)

- `npm install && npm run dev` runs the app; `npm run build` produces a static bundle.
- All listed tests pass (`npm run test`).
- Formatter feature area fully functional; Validator core functional with line/col errors.
- Theme toggle works and persists.
- README documents setup, scripts, structure, and the slice roadmap.
