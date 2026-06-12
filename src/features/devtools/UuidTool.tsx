import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { copyToClipboard } from '../../lib/clipboard';
import { generateUuidV4 } from '../../lib/uuid';

export function UuidTool() {
  const [list, setList] = useState<string[]>([]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="primary" onClick={() => setList((l) => [generateUuidV4(), ...l])}>Generate</Button>
        <Button disabled={list.length === 0} onClick={() => setList([])}>Clear</Button>
        <Button disabled={list.length === 0} onClick={() => copyToClipboard(list.join('\n'))}>Copy all</Button>
      </div>
      <Card title="UUIDs (v4)">
        <div aria-label="UUID list" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, fontFamily: 'var(--mono)', fontSize: 13 }}>
          {list.length === 0 && <span style={{ color: 'var(--text-muted)' }}>No UUIDs yet — click Generate.</span>}
          {list.map((id, i) => (
            <div key={i} data-uuid style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ flex: 1 }}>{id}</span>
              <Button size="sm" onClick={() => copyToClipboard(id)}>Copy</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
