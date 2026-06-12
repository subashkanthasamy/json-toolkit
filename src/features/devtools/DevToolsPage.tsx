import { useState } from 'react';
import { TwoWayTool } from './TwoWayTool';
import { JwtTool } from './JwtTool';
import { TimestampTool } from './TimestampTool';
import { UuidTool } from './UuidTool';
import { base64Encode, base64Decode, urlEncode, urlDecode } from '../../lib/encoding';

type ToolId = 'base64' | 'url' | 'jwt' | 'timestamp' | 'uuid';

const TOOLS: Array<{ id: ToolId; label: string }> = [
  { id: 'base64', label: 'Base64' },
  { id: 'url', label: 'URL Encode' },
  { id: 'jwt', label: 'JWT Decoder' },
  { id: 'timestamp', label: 'Timestamp' },
  { id: 'uuid', label: 'UUID' },
];

export function DevToolsPage() {
  const [tool, setTool] = useState<ToolId>('base64');

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: 0 }}>
      <nav
        aria-label="Dev tools"
        style={{
          flex: '0 0 180px', borderRight: '1px solid var(--border)', background: 'var(--surface)',
          padding: 12, display: 'flex', flexDirection: 'column', gap: 4,
        }}
      >
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            aria-current={tool === t.id}
            className={tool === t.id ? 'tab active' : 'tab'}
            style={{ textAlign: 'left', cursor: 'pointer' }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div style={{ flex: 1, minWidth: 0, overflow: 'auto', padding: 16 }}>
        {tool === 'base64' && (
          <TwoWayTool title="Base64" encode={base64Encode} decode={base64Decode} placeholder="Text to encode, or Base64 to decode…" />
        )}
        {tool === 'url' && (
          <TwoWayTool title="URL" encode={urlEncode} decode={urlDecode} placeholder="Text to encode, or encoded text to decode…" />
        )}
        {tool === 'jwt' && <JwtTool />}
        {tool === 'timestamp' && <TimestampTool />}
        {tool === 'uuid' && <UuidTool />}
      </div>
    </div>
  );
}
