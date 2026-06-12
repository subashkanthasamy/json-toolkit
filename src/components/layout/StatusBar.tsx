import { useMemo } from 'react';
import { CheckCircle2, XCircle, CircleDashed } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { tryParse, computeStats, byteLength, formatBytes } from '../../core/json';

export function StatusBar() {
  const text = useDocumentStore((s) => s.text);

  const info = useMemo(() => {
    if (text.trim() === '') return null;
    const r = tryParse(text);
    const lines = text.split('\n').length;
    const size = formatBytes(byteLength(text));
    if (!r.ok) {
      return { valid: false as const, lines, size, error: `Line ${r.error.position.line}, Col ${r.error.position.column}` };
    }
    const s = computeStats(r.value);
    return { valid: true as const, lines, size, objects: s.objects, arrays: s.arrays };
  }, [text]);

  const item = (label: string, value: string | number) => (
    <span style={{ color: 'var(--text-muted)' }}>
      {label}: <span style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </span>
  );

  return (
    <footer
      style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '5px 16px', fontSize: 12,
        borderTop: '1px solid var(--border)', background: 'var(--surface)', fontFamily: 'var(--mono)',
        minHeight: 28,
      }}
    >
      {info === null && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
          <CircleDashed size={13} /> Ready
        </span>
      )}
      {info && info.valid && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ok-text)' }}>
          <CheckCircle2 size={13} /> Valid JSON
        </span>
      )}
      {info && !info.valid && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--err-text)' }}>
          <XCircle size={13} /> Invalid · {info.error}
        </span>
      )}
      {info && (
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 16 }}>
          {item('Lines', info.lines)}
          {info.valid && item('Objects', info.objects)}
          {info.valid && item('Arrays', info.arrays)}
          {item('Size', info.size)}
        </span>
      )}
    </footer>
  );
}
