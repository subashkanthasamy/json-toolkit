import { useMemo, useState, useCallback } from 'react';
import { tryParse, ParseResult } from '../../core/json';
import { useDocumentStore } from '../../store/documentStore';
import { collectContainerPaths, countNodes } from './treeUtils';

export function useTreeViewer() {
  const input = useDocumentStore((s) => s.text);
  const setInput = useDocumentStore((s) => s.setText);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const parsed: ParseResult | null = useMemo(
    () => (input.trim() === '' ? null : tryParse(input)),
    [input],
  );
  const nodeCount = useMemo(() => (parsed && parsed.ok ? countNodes(parsed.value) : 0), [parsed]);

  const toggle = useCallback(
    (pathKey: string) =>
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(pathKey)) next.delete(pathKey);
        else next.add(pathKey);
        return next;
      }),
    [],
  );

  const expandAll = useCallback(() => {
    if (parsed && parsed.ok) setExpanded(new Set(collectContainerPaths(parsed.value)));
  }, [parsed]);

  const collapseAll = useCallback(() => setExpanded(new Set()), []);

  return { input, setInput, query, setQuery, expanded, toggle, expandAll, collapseAll, parsed, nodeCount };
}
