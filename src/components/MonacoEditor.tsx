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
  m.editor.defineTheme('jsonova-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'string.key.json', foreground: '79c0ff' },
      { token: 'string.value.json', foreground: 'a5d6a4' },
      { token: 'string', foreground: 'a5d6a4' },
      { token: 'number', foreground: 'f0b072' },
      { token: 'keyword.json', foreground: 'd2a8ff' },
      { token: 'keyword', foreground: 'd2a8ff' },
    ],
    colors: {
      'editor.background': '#0E1117',
      'editor.foreground': '#E6E9EE',
      'editorLineNumber.foreground': '#3a4250',
      'editorLineNumber.activeForeground': '#868e9b',
      'editorGutter.background': '#0E1117',
      'editor.lineHighlightBackground': '#12161d',
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': '#4d8df0',
      'editor.selectionBackground': '#23344f',
      'editorWidget.background': '#161B22',
      'editorIndentGuide.background1': '#1d232c',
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
      theme={dark ? 'jsonova-dark' : 'vs'}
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
