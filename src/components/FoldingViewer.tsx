import { useEffect, useMemo, useState } from 'react';
import { computeFoldRegions, computeHiddenLines } from '../lib/folding';

export interface FoldingViewerProps {
  text: string;
  wordWrap: boolean;
}

const miniBtn: React.CSSProperties = {
  padding: '2px 8px', borderRadius: 6, border: '1px solid var(--border)',
  background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontSize: 12,
};

export function FoldingViewer({ text, wordWrap }: FoldingViewerProps) {
  const lines = useMemo(() => (text === '' ? [] : text.split(/\r?\n/)), [text]);
  const regions = useMemo(() => computeFoldRegions(text), [text]);
  const headers = useMemo(() => new Set(regions.map((r) => r.start)), [regions]);

  const [folded, setFolded] = useState<Set<number>>(new Set());
  // Reset folds whenever the underlying text changes.
  useEffect(() => setFolded(new Set()), [text]);

  const hidden = useMemo(() => computeHiddenLines(regions, folded), [regions, folded]);

  const toggle = (line: number) =>
    setFolded((prev) => {
      const next = new Set(prev);
      if (next.has(line)) next.delete(line);
      else next.add(line);
      return next;
    });
  const foldAll = () => setFolded(new Set(regions.map((r) => r.start)));
  const unfoldAll = () => setFolded(new Set());

  return (
    <div
      aria-label="Formatted output"
      style={{
        display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
        background: 'var(--surface)', overflow: 'hidden',
      }}
    >
      {regions.length > 0 && (
        <div style={{ display: 'flex', gap: 6, padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
          <button style={miniBtn} onClick={foldAll}>Fold all</button>
          <button style={miniBtn} onClick={unfoldAll}>Unfold all</button>
        </div>
      )}

      <div
        style={{
          flex: 1, minHeight: 0, overflow: 'auto',
          fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5, padding: '6px 0',
        }}
      >
        {lines.map((line, idx) => {
          if (hidden.has(idx)) return null;
          const isHeader = headers.has(idx);
          const isFolded = folded.has(idx);
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span
                aria-hidden
                style={{
                  flex: '0 0 auto', width: 44, paddingRight: 8, textAlign: 'right',
                  color: 'var(--text-muted)', userSelect: 'none',
                }}
              >
                {idx + 1}
              </span>
              <span style={{ flex: '0 0 auto', width: 18, color: 'var(--text-muted)', userSelect: 'none' }}>
                {isHeader && (
                  <button
                    aria-label={`Toggle fold at line ${idx + 1}`}
                    aria-expanded={!isFolded}
                    onClick={() => toggle(idx)}
                    style={{
                      border: 'none', background: 'none', cursor: 'pointer',
                      color: 'var(--text-muted)', fontSize: 11, padding: 0, lineHeight: 1.5,
                    }}
                  >
                    {isFolded ? '▸' : '▾'}
                  </button>
                )}
              </span>
              <span
                data-fold-line
                style={{
                  flex: 1, minWidth: 0, color: 'var(--text)',
                  whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                  overflowWrap: wordWrap ? 'anywhere' : 'normal',
                }}
              >
                {line}
                {isFolded && <span style={{ color: 'var(--text-muted)' }}> ⋯</span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
