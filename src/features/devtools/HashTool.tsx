import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { hashText, HASH_ALGOS } from '../../lib/hash';
import { copyToClipboard } from '../../lib/clipboard';

const area: React.CSSProperties = {
  width: '100%', minHeight: 100, resize: 'vertical', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)',
};

export function HashTool() {
  const [text, setText] = useState('');
  const [algo, setAlgo] = useState<(typeof HASH_ALGOS)[number]>('SHA-256');
  const [digest, setDigest] = useState('');

  useEffect(() => {
    let alive = true;
    if (text === '') { setDigest(''); return; }
    hashText(algo, text).then((h) => { if (alive) setDigest(h); });
    return () => { alive = false; };
  }, [text, algo]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
          Algorithm
          <select aria-label="Hash algorithm" className="select" value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)}>
            {HASH_ALGOS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <Card title="Text">
        <textarea aria-label="Hash input" style={area} value={text} onChange={(e) => setText(e.target.value)} placeholder="Text to hash…" />
      </Card>
      <Card title={`${algo} digest`} actions={<Button size="sm" disabled={!digest} onClick={() => copyToClipboard(digest)}>Copy</Button>}>
        <div aria-label="Hash output" style={{ padding: 12, fontFamily: 'var(--mono)', fontSize: 13, wordBreak: 'break-all', color: 'var(--tok-string)' }}>
          {digest || <span style={{ color: 'var(--text-muted)' }}>—</span>}
        </div>
      </Card>
    </div>
  );
}
