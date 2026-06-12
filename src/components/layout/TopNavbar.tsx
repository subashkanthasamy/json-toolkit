import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Sun, Moon, Braces } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';
import { NAV_ITEMS } from './navConfig';

export function TopNavbar() {
  const navigate = useNavigate();
  const { mode, setMode } = useTheme();
  const isDark = mode !== 'light';

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const results = NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(query.toLowerCase()));

  const go = (to?: string) => {
    if (!to) return;
    navigate(to);
    setOpen(false);
    setQuery('');
  };

  return (
    <header
      style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '10px 16px',
        borderBottom: '1px solid var(--border)', background: 'var(--surface)', zIndex: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 15.5 }}>
        <span aria-hidden style={{
          display: 'inline-grid', placeItems: 'center', width: 30, height: 30, borderRadius: 9,
          background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: '#fff',
        }}>
          <Braces size={17} />
        </span>
        JSON&nbsp;<span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Studio</span>
      </div>

      {/* command-palette-lite search */}
      <div ref={searchRef} style={{ position: 'relative', flex: 1, maxWidth: 460 }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: 9, color: 'var(--text-muted)' }} />
          <input
            aria-label="Search"
            className="input"
            placeholder="Search tools…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            style={{ width: '100%', paddingLeft: 30 }}
          />
        </div>
        {open && query !== '' && (
          <div className="glass" style={{ position: 'absolute', top: 40, left: 0, right: 0, padding: 6, zIndex: 30, maxHeight: 320, overflow: 'auto' }}>
            {results.length === 0 && <div style={{ padding: 10, color: 'var(--text-muted)', fontSize: 13 }}>No matches</div>}
            {results.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.label}
                  role="button"
                  onClick={() => go(r.to)}
                  className={`navlink${r.status === 'soon' ? ' disabled' : ''}`}
                  style={{ cursor: r.status === 'ready' ? 'pointer' : 'default' }}
                >
                  <Icon size={16} /> <span>{r.label}</span>
                  {r.status === 'soon' && <span className="badge-soon">Soon</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ position: 'relative' }}>
          <button className="btn btn-ghost btn-icon" aria-label="Notifications" onClick={() => setShowNotif((s) => !s)}>
            <Bell size={18} />
          </button>
          {showNotif && (
            <div className="glass" style={{ position: 'absolute', right: 0, top: 42, width: 240, padding: 16, zIndex: 30, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              You’re all caught up.
            </div>
          )}
        </div>

        <button
          className="btn btn-ghost btn-icon"
          aria-label="Toggle theme"
          onClick={() => setMode(isDark ? 'light' : 'dark')}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button aria-label="Profile" className="btn btn-ghost" style={{ padding: 3, borderRadius: 999 }}>
          <span style={{
            display: 'inline-grid', placeItems: 'center', width: 28, height: 28, borderRadius: 999,
            background: 'linear-gradient(135deg, var(--accent), var(--primary))', color: '#fff', fontSize: 12, fontWeight: 700,
          }}>JS</span>
        </button>
      </div>
    </header>
  );
}
