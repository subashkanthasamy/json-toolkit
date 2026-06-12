import { NavLink } from 'react-router-dom';
import { READY_ITEMS } from './navConfig';

export function BottomNav() {
  return (
    <nav
      style={{
        display: 'flex', borderTop: '1px solid var(--border)', background: 'var(--surface)',
      }}
    >
      {READY_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            to={item.to!}
            title={item.label}
            className={({ isActive }) => (isActive ? 'active' : '')}
            style={({ isActive }) => ({
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              padding: '7px 0', fontSize: 10, textDecoration: 'none',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
            })}
          >
            <Icon size={19} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
