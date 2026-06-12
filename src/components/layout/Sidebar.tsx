import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NAV_ITEMS } from './navConfig';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 232 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      style={{
        flex: '0 0 auto', borderRight: '1px solid var(--border)', background: 'var(--surface)',
        display: 'flex', flexDirection: 'column', padding: 10, gap: 4, overflow: 'hidden',
      }}
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const inner = (
          <>
            <Icon size={18} strokeWidth={2} style={{ flex: '0 0 auto' }} />
            {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
            {!collapsed && item.status === 'soon' && <span className="badge-soon">Soon</span>}
          </>
        );
        if (item.status === 'ready' && item.to) {
          return (
            <NavLink
              key={item.label}
              to={item.to}
              title={item.label}
              className={({ isActive }) => `navlink${isActive ? ' active' : ''}`}
            >
              {inner}
            </NavLink>
          );
        }
        return (
          <div key={item.label} className="navlink disabled" title={`${item.label} — coming soon`}>
            {inner}
          </div>
        );
      })}

      <button
        className="btn btn-ghost"
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{ marginTop: 'auto', justifyContent: collapsed ? 'center' : 'flex-start', color: 'var(--text-muted)' }}
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={18} /> Collapse</>}
      </button>
    </motion.aside>
  );
}
