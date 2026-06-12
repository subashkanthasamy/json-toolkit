import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toolbar } from '../../components/ui/Toolbar';
import { copyToClipboard } from '../../lib/clipboard';

const area: React.CSSProperties = {
  width: '100%', minHeight: 120, resize: 'vertical', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)',
};

interface TwoWayToolProps {
  title: string;
  encode: (input: string) => string;
  decode: (input: string) => string;
  placeholder?: string;
  encodeLabel?: string;
  decodeLabel?: string;
}

export function TwoWayTool({ title, encode, decode, placeholder, encodeLabel = 'Encode', decodeLabel = 'Decode' }: TwoWayToolProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const run = (fn: (s: string) => string) => {
    try {
      setOutput(fn(input));
      setError('');
    } catch (e) {
      setOutput('');
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Toolbar>
        <Button variant="primary" onClick={() => run(encode)}>{encodeLabel}</Button>
        <Button onClick={() => run(decode)}>{decodeLabel}</Button>
        <Button onClick={() => { setInput(''); setOutput(''); setError(''); }}>Clear</Button>
        {error && <span style={{ color: 'var(--err-text)', fontSize: 13 }}>{error}</span>}
      </Toolbar>
      <Card title="Input">
        <textarea
          aria-label={`${title} input`} style={area} spellCheck={false}
          value={input} placeholder={placeholder} onChange={(e) => setInput(e.target.value)}
        />
      </Card>
      <Card title="Output" actions={<Button size="sm" disabled={!output} onClick={() => copyToClipboard(output)}>Copy</Button>}>
        <textarea aria-label={`${title} output`} style={area} readOnly value={output} />
      </Card>
    </div>
  );
}
