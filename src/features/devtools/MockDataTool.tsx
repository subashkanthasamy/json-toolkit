import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { generateMock, DEFAULT_MOCK_SPEC, MOCK_TYPES } from '../../lib/mockData';
import { copyToClipboard } from '../../lib/clipboard';

const area: React.CSSProperties = {
  width: '100%', height: '100%', minHeight: 160, resize: 'none', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)', whiteSpace: 'pre',
};

export function MockDataTool() {
  const [spec, setSpec] = useState(DEFAULT_MOCK_SPEC);
  const [count, setCount] = useState(5);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const run = () => {
    try { setOutput(generateMock(spec, count)); setError(''); }
    catch { setOutput(''); setError('Spec must be valid JSON (leaf strings are field types).'); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="primary" onClick={run}>Generate</Button>
        <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
          Count
          <input aria-label="Mock count" type="number" min={1} max={1000} className="input" style={{ width: 80 }} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </label>
        {error && <span style={{ color: 'var(--err-text)', fontSize: 13 }}>{error}</span>}
      </div>
      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 240 }}>
        <Card title="Spec" fill style={{ flex: 1, minWidth: 0 }}>
          <textarea aria-label="Mock spec" style={area} value={spec} onChange={(e) => setSpec(e.target.value)} />
        </Card>
        <Card title="Generated JSON" fill style={{ flex: 1, minWidth: 0 }}
          actions={<Button size="sm" disabled={!output} onClick={() => copyToClipboard(output)}>Copy</Button>}>
          <textarea aria-label="Mock output" style={area} readOnly value={output} />
        </Card>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        Field types: {MOCK_TYPES.join(', ')}
      </div>
    </div>
  );
}
