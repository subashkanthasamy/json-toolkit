import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { epochToDates, dateToEpochSeconds } from '../../lib/datetime';

const row: React.CSSProperties = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' };
const out: React.CSSProperties = { padding: 12, fontFamily: 'var(--mono)', fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 };

export function TimestampTool() {
  const [epoch, setEpoch] = useState('');
  const [unit, setUnit] = useState<'seconds' | 'milliseconds'>('seconds');
  const epochResult = epoch.trim() === '' ? null : epochToDates(Number(epoch), unit);

  const [dateStr, setDateStr] = useState('');
  const dateResult = dateStr.trim() === '' ? null : dateToEpochSeconds(dateStr);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Card title="Epoch → Date">
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={row}>
            <input
              aria-label="Epoch input" className="input" style={{ minWidth: 200 }}
              placeholder="1700000000" value={epoch} onChange={(e) => setEpoch(e.target.value)}
            />
            <select aria-label="Epoch unit" className="select" value={unit} onChange={(e) => setUnit(e.target.value as 'seconds' | 'milliseconds')}>
              <option value="seconds">seconds</option>
              <option value="milliseconds">milliseconds</option>
            </select>
            <Button onClick={() => setEpoch(String(Math.floor(Date.now() / 1000)))}>Now</Button>
          </div>
          {epochResult && (
            epochResult.ok ? (
              <div style={out} aria-label="Epoch result">
                <div><strong>ISO</strong>: {epochResult.iso}</div>
                <div><strong>UTC</strong>: {epochResult.utc}</div>
                <div><strong>Local</strong>: {epochResult.local}</div>
              </div>
            ) : (
              <div style={{ color: 'var(--err-text)', fontSize: 13 }}>{epochResult.error}</div>
            )
          )}
        </div>
      </Card>

      <Card title="Date → Epoch">
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            aria-label="Date input" className="input"
            placeholder="2023-11-14T22:13:20Z" value={dateStr} onChange={(e) => setDateStr(e.target.value)}
          />
          {dateResult && (
            dateResult.ok ? (
              <div style={out}><strong>Epoch (s)</strong>: {dateResult.seconds}</div>
            ) : (
              <div style={{ color: 'var(--err-text)', fontSize: 13 }}>{dateResult.error}</div>
            )
          )}
        </div>
      </Card>
    </div>
  );
}
