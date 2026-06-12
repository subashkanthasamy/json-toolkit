import { useLayoutEffect, useRef, KeyboardEvent } from 'react';

export interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  /** What Tab and auto-indent insert (e.g. '  ' or '\t'). */
  indentUnit: string;
  wordWrap: boolean;
  ariaLabel: string;
  readOnly?: boolean;
  placeholder?: string;
}

export interface EditorEdit {
  value: string;
  selStart: number;
  selEnd: number;
}

/**
 * Pure editor key logic. Returns the resulting value + caret/selection, or null
 * when the key should fall through to the browser's default handling.
 */
export function applyEditorKey(
  value: string,
  selStart: number,
  selEnd: number,
  key: string,
  shiftKey: boolean,
  indentUnit: string,
): EditorEdit | null {
  if (key === 'Tab') {
    // Collapsed selection, plain Tab → insert one indent unit at the caret.
    if (selStart === selEnd && !shiftKey) {
      const next = value.slice(0, selStart) + indentUnit + value.slice(selEnd);
      const caret = selStart + indentUnit.length;
      return { value: next, selStart: caret, selEnd: caret };
    }

    // Otherwise operate per line over the affected region.
    const lineStart = value.lastIndexOf('\n', selStart - 1) + 1;
    const region = value.slice(lineStart, selEnd);
    const lines = region.split('\n');

    if (shiftKey) {
      let removedFirst = 0;
      let removedTotal = 0;
      const out = lines.map((line, idx) => {
        let remove = 0;
        while (remove < indentUnit.length && (line[remove] === ' ' || line[remove] === '\t')) {
          remove++;
        }
        if (idx === 0) removedFirst = remove;
        removedTotal += remove;
        return line.slice(remove);
      });
      const next = value.slice(0, lineStart) + out.join('\n') + value.slice(selEnd);
      return {
        value: next,
        selStart: Math.max(lineStart, selStart - removedFirst),
        selEnd: selEnd - removedTotal,
      };
    }

    const out = lines.map((line) => indentUnit + line);
    const next = value.slice(0, lineStart) + out.join('\n') + value.slice(selEnd);
    return {
      value: next,
      selStart: selStart + indentUnit.length,
      selEnd: selEnd + indentUnit.length * lines.length,
    };
  }

  if (key === 'Enter') {
    const lineStart = value.lastIndexOf('\n', selStart - 1) + 1;
    const line = value.slice(lineStart, selStart);
    const leadMatch = line.match(/^[ \t]*/);
    let lead = leadMatch ? leadMatch[0] : '';
    const prevChar = value[selStart - 1];
    if (prevChar === '{' || prevChar === '[') lead += indentUnit;
    const insert = '\n' + lead;
    const next = value.slice(0, selStart) + insert + value.slice(selEnd);
    const caret = selStart + insert.length;
    return { value: next, selStart: caret, selEnd: caret };
  }

  return null;
}

const style = (wrap: boolean): React.CSSProperties => ({
  width: '100%', height: '100%', resize: 'none', padding: 12,
  fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5,
  background: 'var(--surface)', color: 'var(--text)',
  border: 'none', outline: 'none',
  whiteSpace: wrap ? 'pre-wrap' : 'pre', overflowWrap: wrap ? 'anywhere' : 'normal',
  tabSize: 2,
});

export function CodeEditor({
  value, onChange, indentUnit, wordWrap, ariaLabel, readOnly, placeholder,
}: CodeEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const pendingSelection = useRef<[number, number] | null>(null);

  // Restore caret/selection after a controlled-value update from a key edit.
  useLayoutEffect(() => {
    if (pendingSelection.current && ref.current) {
      const [s, e] = pendingSelection.current;
      ref.current.selectionStart = s;
      ref.current.selectionEnd = e;
      pendingSelection.current = null;
    }
  }, [value]);

  const onKeyDown = (ev: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const ta = ev.currentTarget;
    const edit = applyEditorKey(ta.value, ta.selectionStart, ta.selectionEnd, ev.key, ev.shiftKey, indentUnit);
    if (!edit) return;
    ev.preventDefault();
    pendingSelection.current = [edit.selStart, edit.selEnd];
    onChange(edit.value);
  };

  return (
    <textarea
      ref={ref}
      aria-label={ariaLabel}
      spellCheck={false}
      readOnly={readOnly}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      style={style(wordWrap)}
    />
  );
}
