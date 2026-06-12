import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { AppShell } from './components/layout/AppShell';

const FormatterPage = lazy(() => import('./features/formatter/FormatterPage').then((m) => ({ default: m.FormatterPage })));
const TreeViewerPage = lazy(() => import('./features/treeviewer/TreeViewerPage').then((m) => ({ default: m.TreeViewerPage })));
const ComparePage = lazy(() => import('./features/compare/ComparePage').then((m) => ({ default: m.ComparePage })));
const ConverterPage = lazy(() => import('./features/converter/ConverterPage').then((m) => ({ default: m.ConverterPage })));
const DevToolsPage = lazy(() => import('./features/devtools/DevToolsPage').then((m) => ({ default: m.DevToolsPage })));

function PageLoading() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--text-muted)', fontSize: 13 }}>
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/formatter" replace />} />
            <Route path="/formatter" element={<Suspense fallback={<PageLoading />}><FormatterPage /></Suspense>} />
            <Route path="/tree" element={<Suspense fallback={<PageLoading />}><TreeViewerPage /></Suspense>} />
            <Route path="/compare" element={<Suspense fallback={<PageLoading />}><ComparePage /></Suspense>} />
            <Route path="/convert" element={<Suspense fallback={<PageLoading />}><ConverterPage /></Suspense>} />
            <Route path="/utilities" element={<Suspense fallback={<PageLoading />}><DevToolsPage /></Suspense>} />
            <Route path="*" element={<Navigate to="/formatter" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
