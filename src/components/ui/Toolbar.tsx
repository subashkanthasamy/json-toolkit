import { ReactNode } from 'react';

/** A wrapping flex row used for page action bars. */
export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      {children}
    </div>
  );
}
