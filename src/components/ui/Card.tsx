import { ReactNode, CSSProperties } from 'react';

interface CardProps {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Lets the body flex/scroll inside a fixed-height column. */
  fill?: boolean;
  style?: CSSProperties;
}

export function Card({ title, actions, children, fill, style }: CardProps) {
  return (
    <div
      className="card"
      style={{
        display: 'flex', flexDirection: 'column',
        ...(fill ? { flex: 1, minHeight: 0 } : {}),
        ...style,
      }}
    >
      {(title || actions) && (
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 12px', borderBottom: '1px solid var(--border)',
            background: 'var(--surface-2)',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
            {title}
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>{actions}</span>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', flex: fill ? 1 : undefined, minHeight: 0 }}>
        {children}
      </div>
    </div>
  );
}
