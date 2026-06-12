import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { applyEditorKey, CodeEditor } from '../CodeEditor';

describe('applyEditorKey', () => {
  it('inserts the indent unit at a collapsed caret on Tab', () => {
    const edit = applyEditorKey('ab', 1, 1, 'Tab', false, '  ');
    expect(edit).toEqual({ value: 'a  b', selStart: 3, selEnd: 3 });
  });

  it('inserts a tab character when the indent unit is a tab', () => {
    const edit = applyEditorKey('', 0, 0, 'Tab', false, '\t');
    expect(edit).toEqual({ value: '\t', selStart: 1, selEnd: 1 });
  });

  it('preserves the current line indentation on Enter', () => {
    // caret at end of '  x'
    const edit = applyEditorKey('  x', 3, 3, 'Enter', false, '  ');
    expect(edit?.value).toBe('  x\n  ');
    expect(edit?.selStart).toBe(6);
  });

  it('adds an extra indent level on Enter directly after an open brace', () => {
    const edit = applyEditorKey('{', 1, 1, 'Enter', false, '  ');
    expect(edit?.value).toBe('{\n  ');
    expect(edit?.selStart).toBe(4);
  });

  it('dedents the current line on Shift+Tab', () => {
    const edit = applyEditorKey('    x', 5, 5, 'Tab', true, '  ');
    expect(edit?.value).toBe('  x');
  });

  it('indents every line of a multi-line selection on Tab', () => {
    const value = 'a\nb';
    const edit = applyEditorKey(value, 0, 3, 'Tab', false, '  ');
    expect(edit?.value).toBe('  a\n  b');
  });

  it('returns null for keys it does not handle', () => {
    expect(applyEditorKey('a', 1, 1, 'x', false, '  ')).toBeNull();
  });
});

describe('CodeEditor', () => {
  it('fires onChange with an indented value when Tab is pressed', () => {
    const onChange = vi.fn();
    render(
      <CodeEditor value="ab" onChange={onChange} indentUnit="  " wordWrap ariaLabel="Editor" />,
    );
    const ta = screen.getByLabelText('Editor') as HTMLTextAreaElement;
    ta.setSelectionRange(1, 1);
    fireEvent.keyDown(ta, { key: 'Tab' });
    expect(onChange).toHaveBeenCalledWith('a  b');
  });

  it('does not intercept keys in readOnly mode', () => {
    const onChange = vi.fn();
    render(
      <CodeEditor value="ab" onChange={onChange} indentUnit="  " wordWrap ariaLabel="RO" readOnly />,
    );
    const ta = screen.getByLabelText('RO') as HTMLTextAreaElement;
    ta.setSelectionRange(1, 1);
    fireEvent.keyDown(ta, { key: 'Tab' });
    expect(onChange).not.toHaveBeenCalled();
  });
});
