import { useMemo, useState } from 'react';
import { convert, CONVERT_MODES, ConvertMode } from './convert';
import { Repeat } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Toolbar } from '../../components/ui/Toolbar';
import { PageHeader } from '../../components/ui/PageHeader';
import { copyToClipboard } from '../../lib/clipboard';

const area: React.CSSProperties = {
  width: '100%', height: '100%', resize: 'none', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5, background: 'var(--surface)', color: 'var(--text)',
  whiteSpace: 'pre',
};

export function ConverterPage() {
  const [mode, setMode] = useState<ConvertMode>('json-yaml');
  const [input, setInput] = useState('');

  const result = useMemo(() => convert(mode, input), [mode, input]);
  const inputLabel = CONVERT_MODES.find((m) => m.id === mode)?.inputLabel ?? 'Input';
  const output = result.ok ? result.output : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <PageHeader title="Converters" subtitle="JSON ↔ YAML • CSV • XML • TypeScript" icon={Repeat} />
      <Toolbar>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)' }}>
          Conversion
          <select
            aria-label="Conversion mode" className="select"
            value={mode} onChange={(e) => setMode(e.target.value as ConvertMode)}
          >
            {CONVERT_MODES.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </label>
        <Button onClick={() => setInput('')}>Clear</Button>
        {!result.ok && <span role="status" style={{ color: 'var(--err-text)', fontSize: 13 }}>{result.error}</span>}
      </Toolbar>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <Card title={inputLabel} fill style={{ flex: 1, minWidth: 0 }}>
          <textarea
            aria-label="Converter input" style={area} spellCheck={false}
            value={input} onChange={(e) => setInput(e.target.value)}
            placeholder={`Paste ${inputLabel} here…`}
          />
        </Card>
        <Card
          title="Result" fill style={{ flex: 1, minWidth: 0 }}
          actions={<Button size="sm" disabled={!output} onClick={() => copyToClipboard(output)}>Copy</Button>}
        >
          <textarea aria-label="Converter output" style={area} readOnly value={output} />
        </Card>
      </div>
    </div>
  );
}
