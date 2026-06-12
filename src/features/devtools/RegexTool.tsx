import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { testRegex } from '../../lib/regexTester';

const area: React.CSSProperties = {
  width: '100%', minHeight: 110, resize: 'vertical', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)',
};

export function RegexTool() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const res = testRegex(pattern, flags, text);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>/</span>
        <input aria-label="Regex pattern" className="input" style={{ flex: 1, minWidth: 200, fontFamily: 'var(--mono)' }} value={pattern} placeholder="\d+" onChange={(e) => setPattern(e.target.value)} />
        <span style={{ fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>/</span>
        <input aria-label="Regex flags" className="input" style={{ width: 70, fontFamily: 'var(--mono)' }} value={flags} onChange={(e) => setFlags(e.target.value)} />
      </div>
      <Card title="Test string">
        <textarea aria-label="Regex test text" style={area} value={text} onChange={(e) => setText(e.target.value)} placeholder="Text to match against…" />
      </Card>
      <Card title={res.ok ? `${res.matches.length} match${res.matches.length === 1 ? '' : 'es'}` : 'Error'}>
        <div aria-label="Regex matches" style={{ padding: 12, fontFamily: 'var(--mono)', fontSize: 13 }}>
          {!res.ok && <span style={{ color: 'var(--err-text)' }}>{res.error}</span>}
          {res.ok && res.matches.length === 0 && <span style={{ color: 'var(--text-muted)' }}>No matches</span>}
          {res.ok && res.matches.map((m, i) => (
            <div key={i} data-match style={{ padding: '3px 0' }}>
              <span style={{ color: 'var(--text-muted)' }}>@{m.index}</span>{' '}
              <span style={{ color: 'var(--tok-string)' }}>{JSON.stringify(m.match)}</span>
              {m.groups.length > 0 && <span style={{ color: 'var(--text-muted)' }}> · groups: {m.groups.map((g) => JSON.stringify(g)).join(', ')}</span>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
