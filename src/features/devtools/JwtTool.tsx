import { useMemo, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { decodeJwt, describeClaimTime } from '../../lib/jwt';

const area: React.CSSProperties = {
  width: '100%', minHeight: 90, resize: 'vertical', padding: 12, border: 'none', outline: 'none',
  fontFamily: 'var(--mono)', fontSize: 13, background: 'var(--surface)', color: 'var(--text)',
};
const pre: React.CSSProperties = {
  margin: 0, padding: 12, fontFamily: 'var(--mono)', fontSize: 13, whiteSpace: 'pre-wrap',
  color: 'var(--text)',
};

export function JwtTool() {
  const [token, setToken] = useState('');
  const result = useMemo(() => (token.trim() === '' ? null : decodeJwt(token)), [token]);
  const now = Date.now();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Card title="JWT">
        <textarea
          aria-label="JWT input" style={area} spellCheck={false} value={token}
          placeholder="Paste a JWT (header.payload.signature)…"
          onChange={(e) => setToken(e.target.value)}
        />
      </Card>

      {result && !result.ok && (
        <div role="status" style={{ color: 'var(--err-text)', fontSize: 13 }}>{result.error}</div>
      )}

      {result && result.ok && (
        <>
          <Card title="Header"><pre style={pre}>{JSON.stringify(result.header, null, 2)}</pre></Card>
          <Card title="Payload"><pre style={pre}>{JSON.stringify(result.payload, null, 2)}</pre></Card>
          <Card title="Claims">
            <div style={{ padding: 12, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {(['iat', 'nbf', 'exp'] as const).map((c) => {
                const desc = describeClaimTime(result.payload, c, now);
                return desc ? <div key={c}><strong>{c}</strong>: {desc}</div> : null;
              })}
              <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                Signature is not verified (no secret/key — fully offline).
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
