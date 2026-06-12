# JSON Studio

A premium, fully client-side JSON & developer toolkit. Built with React + TypeScript + Vite.
All processing happens in your browser — JSON is never uploaded.

Dark-default SaaS UI (Inter + JetBrains Mono, glassmorphism, collapsible animated sidebar,
top navbar, status bar, responsive down to a mobile bottom-nav) with a **Monaco** editor on
the Formatter. Pages: Formatter, Tree Viewer, Compare, Converters, Utilities. Dashboard,
Schema Tools, API Tester, AI Assistant and Settings are on the roadmap (shown as "Soon").

## Status

**Shipped so far:**
- **Formatter + Validator** — pretty-print, minify, validate with exact line/column errors,
  copy, share, clear, word-wrap; configurable 2/4-space or tab indent, LF/CRLF line endings
- **Editor** — syntax highlighting (keys/strings/numbers/booleans/null) with line numbers,
  Tab/Shift+Tab indent, Enter auto-indent (extra level after `{`/`[`)
- **Output folding** — indentation-based collapse/expand, fold all/unfold all
- **Tree viewer** — expand/collapse, expand-all/collapse-all, search, node count,
  array/object size summaries, copy node path, copy node value
- **Convert** — JSON → YAML / CSV / XML / TypeScript; CSV / XML → JSON
- **Compare** — structural diff (added/removed/changed by path) with ignore-array-order
- **Dev Tools** — Base64, URL, JWT decoder, Unix timestamp, UUID generator
- Formatter and Tree share one JSON document (Zustand store)
- Light / dark / system theme (persisted)

### Roadmap (planned slices)
YAML → JSON · more language models (Kotlin/Java/Dart/Swift/C#) · REST API tester ·
Schema tools · merge · File management · History (IndexedDB) · mock data generator ·
AI features · Settings · Analytics.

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
- `src/store/` — shared cross-page state (Zustand). `documentStore` is the single source
  of truth for the current JSON text.
- `src/theme/`, `src/components/`, `src/lib/` — shared concerns.

## Testing

Vitest + React Testing Library (jsdom). Run `npm run test`. The JSON engine has the
deepest coverage (valid/invalid fixtures with asserted error positions, round-trip checks).
/---------------/
