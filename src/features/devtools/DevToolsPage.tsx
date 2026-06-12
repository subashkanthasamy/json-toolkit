import { useState } from 'react';
import {
  Wrench, KeyRound, Binary, Link2, Clock, Fingerprint, Hash, ListTree,
  Calculator, CaseSensitive, Regex, Database, ArrowLeft, LucideIcon,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { TwoWayTool } from './TwoWayTool';
import { JwtTool } from './JwtTool';
import { TimestampTool } from './TimestampTool';
import { UuidTool } from './UuidTool';
import { HashTool } from './HashTool';
import { NumberBaseTool } from './NumberBaseTool';
import { TextCaseTool } from './TextCaseTool';
import { RegexTool } from './RegexTool';
import { MockDataTool } from './MockDataTool';
import { base64Encode, base64Decode, urlEncode, urlDecode } from '../../lib/encoding';
import { jsonToQuery, queryToJson } from '../../lib/queryString';

interface Tool {
  id: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  render: () => JSX.Element;
}

const TOOLS: Tool[] = [
  { id: 'base64', label: 'Base64', desc: 'Encode / decode Base64', icon: Binary, render: () => <TwoWayTool title="Base64" encode={base64Encode} decode={base64Decode} placeholder="Text or Base64…" /> },
  { id: 'url', label: 'URL Encode', desc: 'Encode / decode URL components', icon: Link2, render: () => <TwoWayTool title="URL" encode={urlEncode} decode={urlDecode} placeholder="Text or encoded text…" /> },
  { id: 'jwt', label: 'JWT Decoder', desc: 'Decode header, payload & claims', icon: KeyRound, render: () => <JwtTool /> },
  { id: 'timestamp', label: 'Timestamp', desc: 'Unix epoch ↔ date', icon: Clock, render: () => <TimestampTool /> },
  { id: 'uuid', label: 'UUID', desc: 'Generate v4 UUIDs', icon: Fingerprint, render: () => <UuidTool /> },
  { id: 'hash', label: 'Hash', desc: 'SHA-1 / 256 / 512 digests', icon: Hash, render: () => <HashTool /> },
  { id: 'querystring', label: 'Query String', desc: 'JSON ↔ query string', icon: ListTree, render: () => <TwoWayTool title="Query string" encode={jsonToQuery} decode={queryToJson} encodeLabel="JSON → Query" decodeLabel="Query → JSON" placeholder="JSON object or a?b=… query" /> },
  { id: 'base', label: 'Number Base', desc: 'Convert between 2–36', icon: Calculator, render: () => <NumberBaseTool /> },
  { id: 'case', label: 'Text Case', desc: 'camel, snake, kebab, …', icon: CaseSensitive, render: () => <TextCaseTool /> },
  { id: 'regex', label: 'Regex Tester', desc: 'Test patterns live', icon: Regex, render: () => <RegexTool /> },
  { id: 'mock', label: 'Mock Data', desc: 'Generate sample JSON', icon: Database, render: () => <MockDataTool /> },
];

export function DevToolsPage() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = TOOLS.find((t) => t.id === activeId) ?? null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, padding: 16, gap: 14 }}>
      <PageHeader title="Utilities" subtitle="A toolbox of everyday developer helpers" icon={Wrench} />

      {!active && (
        <div
          aria-label="Tool grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12, overflow: 'auto', paddingBottom: 8 }}
        >
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className="card"
                style={{ textAlign: 'left', cursor: 'pointer', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--card)', transition: 'border-color .14s, transform .06s' }}
              >
                <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 9, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  <Icon size={19} />
                </span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{t.label}</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{t.desc}</span>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn btn-ghost" onClick={() => setActiveId(null)} aria-label="Back to tools">
              <ArrowLeft size={16} /> All tools
            </button>
            <span style={{ fontWeight: 600 }}>{active.label}</span>
          </div>
          <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            {active.render()}
          </div>
        </div>
      )}
    </div>
  );
}
