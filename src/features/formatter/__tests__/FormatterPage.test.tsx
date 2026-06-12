import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FormatterPage } from '../FormatterPage';
import { useDocumentStore } from '../../../store/documentStore';

beforeEach(() => {
  useDocumentStore.setState({ text: '' });
});

function typeInput(value: string) {
  const input = screen.getByLabelText('JSON input') as HTMLTextAreaElement;
  fireEvent.change(input, { target: { value } });
}

function readOutput(): string {
  const out = screen.getByLabelText('Formatted output');
  return Array.from(out.querySelectorAll('[data-fold-line]'))
    .map((e) => e.textContent ?? '')
    .join('\n');
}

describe('FormatterPage', () => {
  it('formats input when Format is clicked', () => {
    render(<FormatterPage />);
    typeInput('{"a":1}');
    fireEvent.click(screen.getByRole('button', { name: 'Format' }));
    expect(readOutput()).toBe('{\n  "a": 1\n}');
    expect(screen.getByRole('status')).toHaveTextContent('Valid JSON');
  });

  it('shows an error chip for invalid input', () => {
    render(<FormatterPage />);
    typeInput('{"a":1,}');
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Line 1, Col 8/);
  });

  it('uses the selected indent width when formatting', () => {
    render(<FormatterPage />);
    typeInput('{"a":1}');
    fireEvent.change(screen.getByLabelText('Indent'), { target: { value: 'four' } });
    fireEvent.click(screen.getByRole('button', { name: 'Format' }));
    expect(readOutput()).toBe('{\n    "a": 1\n}');
  });
});
