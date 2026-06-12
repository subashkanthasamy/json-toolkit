import Editor, { loader, BeforeMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';

// Use the bundled monaco (no CDN) so the app stays fully offline.
self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === 'json') return new jsonWorker();
    return new editorWorker();
  },
};
loader.config({ monaco });

const beforeMount: BeforeMount = (m) => {
  m.editor.defineTheme('json-studio-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'string.key.json', foreground: 'c4b5fd' },
      { token: 'string.value.json', foreground: '86efac' },
      { token: 'string', foreground: '86efac' },
      { token: 'number', foreground: '93c5fd' },
      { token: 'keyword.json', foreground: 'f0abfc' },
      { token: 'keyword', foreground: 'f0abfc' },
    ],
    colors: {
      'editor.background': '#111827',
      'editor.foreground': '#F9FAFB',
      'editorLineNumber.foreground': '#3a465c',
      'editorLineNumber.activeForeground': '#9CA3AF',
      'editorGutter.background': '#111827',
      'editor.lineHighlightBackground': '#1b2433',
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': '#3B82F6',
      'editor.selectionBackground': '#2a3a5e',
      'editorWidget.background': '#1F2937',
      'editorIndentGuide.background1': '#222c3c',
    },
  });
};

export interface MonacoEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  ariaLabel?: string;
  dark?: boolean;
}

export default function MonacoEditor({
  value, onChange, language = 'json', readOnly = false, ariaLabel, dark = true,
}: MonacoEditorProps) {
  return (
    <Editor
      language={language}
      value={value}
      theme={dark ? 'json-studio-dark' : 'vs'}
      beforeMount={beforeMount}
      onChange={(v) => onChange?.(v ?? '')}
      options={{
        readOnly,
        ariaLabel,
        minimap: { enabled: false },
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 13,
        lineHeight: 20,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        smoothScrolling: true,
        renderLineHighlight: 'all',
        tabSize: 2,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      }}
    />
  );
}
