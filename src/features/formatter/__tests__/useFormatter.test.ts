import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormatter } from '../useFormatter';
import { useDocumentStore } from '../../../store/documentStore';

describe('useFormatter', () => {
  beforeEach(() => {
    useDocumentStore.setState({ text: '' });
  });

  it('formats valid input', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.format());
    expect(result.current.state.output).toBe('{\n  "a": 1\n}');
    expect(result.current.state.validation).toEqual({ valid: true });
  });

  it('minifies valid input', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{\n  "a": 1\n}'));
    act(() => result.current.minify());
    expect(result.current.state.output).toBe('{"a":1}');
  });

  it('validate sets an error result and leaves output empty', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1,}'));
    act(() => result.current.validate());
    expect(result.current.state.validation?.valid).toBe(false);
    expect(result.current.state.output).toBe('');
  });

  it('format on invalid input shows error, no throw, empty output', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{bad}'));
    act(() => result.current.format());
    expect(result.current.state.validation?.valid).toBe(false);
    expect(result.current.state.output).toBe('');
  });

  it('clear resets input, output, and validation', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.format());
    act(() => result.current.clear());
    expect(result.current.state.input).toBe('');
    expect(result.current.state.output).toBe('');
    expect(result.current.state.validation).toBeNull();
  });

  it('toggleWordWrap flips the flag', () => {
    const { result } = renderHook(() => useFormatter());
    const before = result.current.state.wordWrap;
    act(() => result.current.toggleWordWrap());
    expect(result.current.state.wordWrap).toBe(!before);
  });

  it('formats with 4-space indent when indentOption is "four"', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.setIndentOption('four'));
    act(() => result.current.format());
    expect(result.current.state.output).toBe('{\n    "a": 1\n}');
  });

  it('formats with tab indent and exposes the matching indentUnit', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setIndentOption('tab'));
    expect(result.current.indentUnit).toBe('\t');
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.format());
    expect(result.current.state.output).toBe('{\n\t"a": 1\n}');
  });

  it('formats with CRLF line endings when newlineOption is "crlf"', () => {
    const { result } = renderHook(() => useFormatter());
    act(() => result.current.setInput('{"a":1}'));
    act(() => result.current.setNewlineOption('crlf'));
    act(() => result.current.format());
    expect(result.current.state.output).toBe('{\r\n  "a": 1\r\n}');
  });
});
