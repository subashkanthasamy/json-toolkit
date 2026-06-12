import { useMemo, useState } from 'react';
import { BarChart3, Zap, Sparkles, X, Copy } from 'lucide-react';
import { tryParse, computeStats, byteLength, formatBytes } from '../../core/json';
import { toTypescript } from '../converter/toTypescript';
import { toYaml } from '../converter/toYaml';
import { toXml } from '../converter/toXml';
import { Button } from '../../components/ui/Button';
import { copyToClipboard } from '../../lib/clipboard';

const section: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase',
  color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 7, margin: '0 0 10px',
};
const statRow: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13,
  borderBottom: '1px solid var(--border)',
};

interface QuickAction {
  label: string;
  run?: (text: string) => string;
}
const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Generate TypeScript', run: (t) => toTypescript(parse(t)) },
  { label: 'Export YAML', run: (t) => toYaml(parse(t)) },
  { label: 'Export XML', run: (t) => toXml(parse(t)) },
  { label: 'Generate Schema' },
  { label: 'Generate Kotlin Model' },
  { label: 'Generate Mock Data' },
];

function parse(text: string) {
  const r = tryParse(text);
  if (!r.ok) throw new Error('Invalid JSON');
  return r.value;
}

export function InsightsPanel({ text }: { text: string }) {
  const [result, setResult] = useState<{ title: string; body: string } | null>(null);

  const stats = useMemo(() => {
    if (text.trim() === '') return null;
    const r = tryParse(text);
    if (!r.ok) return null;
    return { ...computeStats(r.value), size: formatBytes(byteLength(text)) };
  }, [text]);

  const runAction = (a: QuickAction) => {
    if (!a.run) return;
    try {
      setResult({ title: a.label, body: a.run(text) });
    } catch {
      setResult({ title: a.label, body: '// Enter valid JSON first.' });
    }
  };

  return (
    <aside
      className="card"
      style={{ flex: '0 0 300px', minWidth: 0, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <div>
        <h3 style={section}><BarChart3 size={14} /> JSON Statistics</h3>
        {stats === null ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>Enter valid JSON to see stats.</p>
        ) : (
          <div aria-label="JSON statistics">
            {([['Objects', stats.objects], ['Arrays', stats.arrays], ['Keys', stats.keys], ['Depth', stats.depth], ['Size', stats.size]] as const).map(([k, v]) => (
              <div key={k} style={statRow}>
                <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ fontFamily: 'var(--mono)', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 style={section}><Zap size={14} /> Quick Actions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {QUICK_ACTIONS.map((a) => (
            <Button key={a.label} size="sm" disabled={!a.run} onClick={() => runAction(a)} style={{ justifyContent: 'flex-start' }}>
              {a.label}{!a.run && <span className="badge-soon">Soon</span>}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={section}><Sparkles size={14} /> AI Insights</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {['Explain Structure', 'Detect Issues', 'Suggest Improvements'].map((l) => (
            <Button key={l} size="sm" disabled style={{ justifyContent: 'flex-start' }}>
              {l}<span className="badge-soon">Soon</span>
            </Button>
          ))}
        </div>
      </div>

      {result && (
        <div
          role="dialog"
          aria-label="Quick action result"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 24 }}
          onClick={() => setResult(null)}
        >
          <div className="card" style={{ width: 'min(720px, 100%)', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
              <strong style={{ fontSize: 13 }}>{result.title}</strong>
              <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                <Button size="sm" onClick={() => copyToClipboard(result.body)}><Copy size={13} /> Copy</Button>
                <Button size="sm" onClick={() => setResult(null)}><X size={13} /></Button>
              </span>
            </div>
            <pre style={{ margin: 0, padding: 14, overflow: 'auto', fontFamily: 'var(--mono)', fontSize: 12.5, whiteSpace: 'pre' }}>{result.body}</pre>
          </div>
        </div>
      )}
    </aside>
  );
}
