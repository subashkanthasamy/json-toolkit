import { NavLink } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

const tabClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'tab active' : 'tab');

const TABS = [
  { to: '/formatter', label: 'Formatter' },
  { to: '/tree', label: 'Tree' },
  { to: '/convert', label: 'Convert' },
  { to: '/compare', label: 'Compare' },
  { to: '/devtools', label: 'Dev Tools' },
];

export function Header() {
  return (
    <header
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 18px', borderBottom: '1px solid var(--border)',
        background: 'var(--surface)', gap: 16, boxShadow: 'var(--shadow)', zIndex: 1,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
          <span aria-hidden style={{
            display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 7,
            background: 'var(--primary)', color: 'var(--primary-text)', fontSize: 13, fontWeight: 800,
          }}>{'{}'}</span>
          JSON Toolkit
        </span>
        <nav style={{ display: 'flex', gap: 4 }}>
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} className={tabClass}>{t.label}</NavLink>
          ))}
        </nav>
      </div>
      <ThemeToggle />
    </header>
  );
}
