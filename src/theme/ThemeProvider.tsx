import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
const STORAGE_KEY = 'json-toolkit-theme';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolve(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    const mql = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    return mql?.matches ? 'dark' : 'light';
  }
  return mode;
}

function readStored(): ThemeMode | null {
  try {
    return (localStorage.getItem(STORAGE_KEY) as ThemeMode) || null;
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => readStored() || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolve(mode));
  }, [mode]);

  const setMode = (m: ThemeMode) => {
    try { localStorage.setItem(STORAGE_KEY, m); } catch { /* unavailable in some envs */ }
    setModeState(m);
  };

  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
