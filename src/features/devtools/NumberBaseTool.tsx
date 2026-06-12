import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { convertBase } from '../../lib/numberBase';

const BASES = [2, 8, 10, 16, 32, 36];

export function NumberBaseTool() {
  const [value, setValue] = useState('');
  const [from, setFrom] = useState(10);
  const [to, setTo] = useState(16);
  const res = value.trim() === '' ? null : convertBase(value, from, to);

  return (
    <Card title="Number base converter">
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input aria-label="Number value" className="input" style={{ minWidth: 180 }} value={value} placeholder="e.g. 255" onChange={(e) => setValue(e.target.value)} />
          <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
            From
            <select aria-label="From base" className="select" value={from} onChange={(e) => setFrom(Number(e.target.value))}>
              {BASES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
            To
            <select aria-label="To base" className="select" value={to} onChange={(e) => setTo(Number(e.target.value))}>
              {BASES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
        </div>
        <div aria-label="Base result" style={{ fontFamily: 'var(--mono)', fontSize: 16 }}>
          {res === null ? <span style={{ color: 'var(--text-muted)' }}>—</span>
            : res.ok ? <span style={{ color: 'var(--tok-number)' }}>{res.value}</span>
              : <span style={{ color: 'var(--err-text)' }}>{res.error}</span>}
        </div>
      </div>
    </Card>
  );
}
