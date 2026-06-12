import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { Header } from './components/Header';
import { FormatterPage } from './features/formatter/FormatterPage';
import { TreeViewerPage } from './features/treeviewer/TreeViewerPage';
import { DevToolsPage } from './features/devtools/DevToolsPage';
import { ConverterPage } from './features/converter/ConverterPage';
import { ComparePage } from './features/compare/ComparePage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Header />
          <main style={{ flex: 1, minHeight: 0 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/formatter" replace />} />
              <Route path="/formatter" element={<FormatterPage />} />
              <Route path="/tree" element={<TreeViewerPage />} />
              <Route path="/convert" element={<ConverterPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/devtools" element={<DevToolsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
