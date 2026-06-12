import { useMemo, useState } from 'react';
import { tryParse } from '../../core/json';
import { diffJson, summarize, DiffEntry } from './diff';
import { GitCompare } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Toolbar } from '../../components/ui/Toolbar';
import { PageHeader } from '../../components/ui/PageHeader';

const area: React.CSSProperties = {
  width: '100%', height: '100%', resize: 'none', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5, background: 'var(--surface)', color: 'var(--text)',
  whiteSpace: 'pre',
};

const COLOR: Record<DiffEntry['type'], { bg: string; text: string; sign: string }> = {
  added: { bg: 'var(--ok-bg)', text: 'var(--ok-text)', sign: '+' },
  removed: { bg: 'var(--err-bg)', text: 'var(--err-text)', sign: '−' },
  changed: { bg: 'var(--warn-bg)', text: 'var(--warn-text)', sign: '~' },
};

type Report =
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'ok'; entries: DiffEntry[]; summary: { added: number; removed: number; changed: number } };

export function ComparePage() {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [ignoreOrder, setIgnoreOrder] = useState(false);

  const report = useMemo((): Report => {
    if (left.trim() === '' || right.trim() === '') return { status: 'empty' };
    const a = tryParse(left);
    const b = tryParse(right);
    if (!a.ok) return { status: 'error', message: `Left is invalid JSON (line ${a.error.position.line}, col ${a.error.position.column})` };
    if (!b.ok) return { status: 'error', message: `Right is invalid JSON (line ${b.error.position.line}, col ${b.error.position.column})` };
    const entries = diffJson(a.value, b.value, { ignoreOrder });
    return { status: 'ok', entries, summary: summarize(entries) };
  }, [left, right, ignoreOrder]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <PageHeader title="Compare JSON" subtitle="Structural diff • Added / Removed / Changed" icon={GitCompare} />
      <Toolbar>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={ignoreOrder} onChange={(e) => setIgnoreOrder(e.target.checked)} />
          Ignore array order
        </label>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Formatting/whitespace is always ignored (compared structurally).
        </span>
        {report.status === 'ok' && (
          <span data-summary style={{ marginLeft: 'auto', fontSize: 13 }}>
            <span style={{ color: 'var(--ok-text)' }}>+{report.summary.added}</span>{' '}
            <span style={{ color: 'var(--err-text)' }}>−{report.summary.removed}</span>{' '}
            <span style={{ color: 'var(--warn-text)' }}>~{report.summary.changed}</span>
          </span>
        )}
      </Toolbar>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <Card title="Left" fill style={{ flex: 1, minWidth: 0 }}>
          <textarea aria-label="Left JSON" style={area} spellCheck={false} value={left} onChange={(e) => setLeft(e.target.value)} placeholder="Paste JSON…" />
        </Card>
        <Card title="Right" fill style={{ flex: 1, minWidth: 0 }}>
          <textarea aria-label="Right JSON" style={area} spellCheck={false} value={right} onChange={(e) => setRight(e.target.value)} placeholder="Paste JSON…" />
        </Card>

        <Card title="Differences" fill style={{ flex: 1.2, minWidth: 0 }}>
          <div aria-label="Diff report" style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 8, fontFamily: 'var(--mono)', fontSize: 12.5 }}>
            {report.status === 'empty' && <span style={{ color: 'var(--text-muted)' }}>Paste JSON in both panels to compare.</span>}
            {report.status === 'error' && <span role="status" style={{ color: 'var(--err-text)' }}>{report.message}</span>}
            {report.status === 'ok' && report.entries.length === 0 && (
              <span style={{ color: 'var(--ok-text)' }}>No differences — documents are equivalent.</span>
            )}
            {report.status === 'ok' && report.entries.map((d, i) => {
              const c = COLOR[d.type];
              return (
                <div key={i} data-diff-entry style={{ background: c.bg, color: c.text, padding: '3px 8px', borderRadius: 4, marginBottom: 3 }}>
                  <strong>{c.sign} {d.path}</strong>
                  {d.type === 'changed' && <div style={{ opacity: 0.9 }}>{d.left} → {d.right}</div>}
                  {d.type === 'added' && <div style={{ opacity: 0.9 }}>{d.right}</div>}
                  {d.type === 'removed' && <div style={{ opacity: 0.9 }}>{d.left}</div>}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
