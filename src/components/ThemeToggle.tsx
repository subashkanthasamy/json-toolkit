import { useTheme, ThemeMode } from '../theme/ThemeProvider';

const MODES: ThemeMode[] = ['light', 'dark', 'system'];

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <select
      aria-label="Theme"
      value={mode}
      onChange={(e) => setMode(e.target.value as ThemeMode)}
      style={{
        background: 'var(--surface)', color: 'var(--text)',
        border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px',
      }}
    >
      {MODES.map((m) => (
        <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>
      ))}
    </select>
  );
}
