import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../../theme/ThemeProvider';
import { ConverterPage } from '../ConverterPage';

// Monaco can't run in jsdom — swap in a plain textarea with the same aria-labels.
vi.mock('../../../components/MonacoEditor', () => import('../../../test/monacoMock'));

function renderPage() {
  return render(<ThemeProvider><ConverterPage /></ThemeProvider>);
}
const input = () => screen.getByLabelText('Converter input') as HTMLTextAreaElement;
const output = () => (screen.getByLabelText('Converter output') as HTMLTextAreaElement).value;

describe('ConverterPage', () => {
  it('converts JSON to YAML by default', () => {
    renderPage();
    fireEvent.change(input(), { target: { value: '{"a":1}' } });
    expect(output()).toBe('a: 1\n');
  });

  it('switches to JSON → Kotlin', () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Conversion mode'), { target: { value: 'json-kotlin' } });
    fireEvent.change(input(), { target: { value: '{"id":1}' } });
    expect(output()).toContain('data class Root(');
    expect(output()).toContain('val id: Int');
  });

  it('switches to YAML → JSON', () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Conversion mode'), { target: { value: 'yaml-json' } });
    fireEvent.change(input(), { target: { value: 'a: 1\nb: two' } });
    expect(JSON.parse(output())).toEqual({ a: 1, b: 'two' });
  });

  it('loads a sample for the active input type', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Sample/ }));
    expect(input().value).toContain('"name": "Ada"');
  });

  it('shows an error for invalid JSON', () => {
    renderPage();
    fireEvent.change(input(), { target: { value: '{bad}' } });
    expect(screen.getByRole('status')).toHaveTextContent(/Invalid JSON/);
  });
});
