import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { TEXT_TRANSFORMS } from '../../lib/textTransforms';
import { copyToClipboard } from '../../lib/clipboard';

const area: React.CSSProperties = {
  width: '100%', minHeight: 70, resize: 'vertical', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)',
};

export function TextCaseTool() {
  const [text, setText] = useState('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Card title="Text">
        <textarea aria-label="Text case input" style={area} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type some text…" />
      </Card>
      <Card title="Conversions">
        <div aria-label="Case results" style={{ padding: 8, display: 'flex', flexDirection: 'column' }}>
          {TEXT_TRANSFORMS.map((t) => {
            const value = text ? t.fn(text) : '';
            return (
              <div key={t.label} data-case style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ width: 130, flex: '0 0 auto', color: 'var(--text-muted)', fontSize: 12.5 }}>{t.label}</span>
                <span style={{ flex: 1, minWidth: 0, fontFamily: 'var(--mono)', fontSize: 13, wordBreak: 'break-all' }}>{value || '—'}</span>
                <Button size="sm" disabled={!value} onClick={() => copyToClipboard(value)}>Copy</Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
