# JSON Tree Viewer — Design

**Date:** 2026-06-11
**Status:** Approved (design)

## Context

Next vertical slice after Formatter/Validator + folding. Adds an interactive tree view of
the parsed JSON (spec feature area #3). Reuses the existing parser AST (`JsonValue`); no new
parsing. Introduces a shared document store so the Formatter and Tree Viewer operate on the
same JSON text (the spec's "single source of truth").

## Scope

- Recursive tree of the parsed JSON with **expand/collapse** per node.
- **Expand all / Collapse all**.
- **Search nodes** — filters to matching subtrees, auto-expands them, highlights matches.
- **Node count** and **array-size / object-key counts** in collapsed summaries.
- **Copy node path** (`$.users[0].name`) and **Copy node value** (subtree as JSON).
- Header **navigation tabs**: Formatter | Tree.
- Shared input via a **Zustand** store (`useDocumentStore`).

Deferred: editing within the tree, virtualization for very large trees (noted as future).

## Shared store

`src/store/documentStore.ts` — `useDocumentStore` holding `{ text, setText }`. The Formatter
input and Tree input both bind to it. `useFormatter` is refactored so `input` comes from the
store (output/validation/options stay local). Tests reset the store in `beforeEach`.

## core/json additions

- `tryParse(input): { ok: true; value: JsonValue } | { ok: false; error: JsonError }`
  (`parseResult.ts`) — non-throwing parse for the viewer.
- `stringifyValue(node, options?)` — refactor the formatter's internal `render` into a public
  AST serializer; `prettyPrint`/`minify` delegate to it. Used by "Copy node value".
- Barrel exports `tryParse`, `ParseResult`, `stringifyValue`.

## Tree utilities (`src/features/treeviewer/treeUtils.ts`)

- `buildPath(segments)` → `$`-rooted path string (`.key` for identifiers, `["x"]` otherwise,
  `[i]` for indices).
- `countNodes(node)` → total node count.
- `valuePreview(node)` → primitive text, or `[…] N items` / `{…} N keys` for containers.
- `subtreeMatches(node, key, query)` → case-insensitive match on key or primitive text,
  recursively. Drives search filtering.
- `collectContainerPaths(node)` → all container path keys (for Expand all).

## Components & hook

- `useTreeViewer` — reads `input` from the store; holds `query` and `expanded: Set<string>`
  (path keys). Exposes `parsed` (memoized `tryParse`), toggle/expandAll/collapseAll, setQuery,
  node count. Root renders expanded always; non-root containers open when in `expanded` (or
  forced open while searching within a matching subtree).
- `TreeNode` (recursive) — one row: toggle ▾/▸ for containers, key label, type-colored value
  or container summary, hover **Copy path** / **Copy value**. While searching, renders only
  matching subtrees and highlights matches.
- `TreeViewerPage` — shared input (top), toolbar (search, Expand all, Collapse all, node
  count, parse-error chip), tree (below).

Type colors via existing theme tokens: keys `--text`, strings `--ok-text`, numbers
`--primary`, boolean/null `--text-muted`.

## Navigation

`Header` gains `NavLink`s (Formatter | Tree). `App` adds the `/tree` route.

## Testing

- `treeUtils` unit tests: `buildPath` (keys/indices/special), `countNodes`, `valuePreview`,
  `subtreeMatches`, `collectContainerPaths`.
- `core/json`: `tryParse` ok/error; `stringifyValue` round-trips with `prettyPrint`.
- `useFormatter` tests updated for store-backed input (with store reset).
- `TreeViewerPage` component tests: renders tree, toggle collapses/expands, Expand all /
  Collapse all, search filters to matches, node count shown, Copy path calls clipboard with
  the right path.

## Definition of Done

`npm run test` green; `npm run build` clean; Formatter and Tree share input; all listed
tree features functional.
