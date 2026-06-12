import { useLayoutEffect, useMemo, useRef, KeyboardEvent, UIEvent } from 'react';
import { highlightTokens, HlType } from '../lib/highlight';
import { applyEditorKey } from './CodeEditor';

export interface HighlightedEditorProps {
  value: string;
  onChange: (next: string) => void;
  indentUnit: string;
  wordWrap: boolean;
  ariaLabel: string;
  placeholder?: string;
}

const COLOR: Record<HlType, string> = {
  key: 'var(--tok-key)',
  string: 'var(--tok-string)',
  number: 'var(--tok-number)',
  boolean: 'var(--tok-bool)',
  null: 'var(--tok-null)',
  punct: 'var(--tok-punct)',
  text: 'var(--text)',
};

const FONT = 13;
const LINE_HEIGHT = 1.5;
const PAD = 12;

function textStyle(wrap: boolean): React.CSSProperties {
  return {
    margin: 0,
    padding: PAD,
    fontFamily: 'var(--mono)',
    fontSize: FONT,
    lineHeight: LINE_HEIGHT,
    border: 'none',
    whiteSpace: wrap ? 'pre-wrap' : 'pre',
    overflowWrap: wrap ? 'anywhere' : 'normal',
    wordBreak: 'normal',
    tabSize: 2,
    letterSpacing: 'normal',
  };
}

export function HighlightedEditor({
  value, onChange, indentUnit, wordWrap, ariaLabel, placeholder,
}: HighlightedEditorProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const pendingSelection = useRef<[number, number] | null>(null);

  const tokens = useMemo(() => highlightTokens(value), [value]);
  const lineCount = useMemo(() => (value === '' ? 1 : value.split('\n').length), [value]);

  useLayoutEffect(() => {
    if (pendingSelection.current && taRef.current) {
      const [s, e] = pendingSelection.current;
      taRef.current.selectionStart = s;
      taRef.current.selectionEnd = e;
      pendingSelection.current = null;
    }
  }, [value]);

  const onScroll = (ev: UIEvent<HTMLTextAreaElement>) => {
    const ta = ev.currentTarget;
    if (overlayRef.current) {
      overlayRef.current.scrollTop = ta.scrollTop;
      overlayRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  const onKeyDown = (ev: KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = ev.currentTarget;
    const edit = applyEditorKey(ta.value, ta.selectionStart, ta.selectionEnd, ev.key, ev.shiftKey, indentUnit);
    if (!edit) return;
    ev.preventDefault();
    pendingSelection.current = [edit.selStart, edit.selEnd];
    onChange(edit.value);
  };

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: 0, background: 'var(--surface)', overflow: 'hidden' }}>
      <div
        ref={gutterRef}
        aria-hidden
        style={{
          flex: '0 0 auto', overflow: 'hidden', textAlign: 'right',
          padding: `${PAD}px 8px ${PAD}px 10px`, color: 'var(--text-muted)',
          fontFamily: 'var(--mono)', fontSize: FONT, lineHeight: LINE_HEIGHT,
          userSelect: 'none', borderRight: '1px solid var(--border)', background: 'var(--surface-2)',
        }}
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <pre
          ref={overlayRef}
          aria-hidden
          data-highlight-overlay
          style={{
            ...textStyle(wordWrap),
            position: 'absolute', inset: 0, overflow: 'hidden',
            color: 'var(--text)', pointerEvents: 'none',
          }}
        >
          {tokens.map((t, i) => (
            <span key={i} style={{ color: COLOR[t.type] }}>{t.value}</span>
          ))}
        </pre>
        <textarea
          ref={taRef}
          aria-label={ariaLabel}
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={onScroll}
          style={{
            ...textStyle(wordWrap),
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            resize: 'none', overflow: 'auto', background: 'transparent',
            color: 'transparent', caretColor: 'var(--text)', outline: 'none',
          }}
        />
      </div>
    </div>
  );
}
