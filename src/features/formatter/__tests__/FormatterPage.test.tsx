import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FormatterPage } from '../FormatterPage';
import { ThemeProvider } from '../../../theme/ThemeProvider';
import { useDocumentStore } from '../../../store/documentStore';

// Monaco can't run in jsdom — render plain textareas with the same aria-labels.
vi.mock('../../../components/MonacoEditor', () => import('../../../test/monacoMock'));

function renderPage() {
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <FormatterPage />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  useDocumentStore.setState({ text: '' });
});

function typeInput(value: string) {
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value } });
}
function output() {
  return (screen.getByLabelText('Formatted output') as HTMLTextAreaElement).value;
}

describe('FormatterPage', () => {
  it('formats input when Format is clicked', () => {
    renderPage();
    typeInput('{"a":1}');
    fireEvent.click(screen.getByRole('button', { name: /Format/ }));
    expect(output()).toBe('{\n  "a": 1\n}');
  });

  it('minifies input', () => {
    renderPage();
    typeInput('{\n  "a": 1\n}');
    fireEvent.click(screen.getByRole('button', { name: /Minify/ }));
    expect(output()).toBe('{"a":1}');
  });

  it('uses the selected indent width', () => {
    renderPage();
    typeInput('{"a":1}');
    fireEvent.change(screen.getByLabelText('Indent'), { target: { value: 'four' } });
    fireEvent.click(screen.getByRole('button', { name: /Format/ }));
    expect(output()).toBe('{\n    "a": 1\n}');
  });

  it('leaves output empty for invalid JSON', () => {
    renderPage();
    typeInput('{bad}');
    fireEvent.click(screen.getByRole('button', { name: /Format/ }));
    expect(output()).toBe('');
  });

  it('shows JSON statistics for valid input', () => {
    renderPage();
    typeInput('{"a":[1,2]}');
    const stats = screen.getByLabelText('JSON statistics');
    expect(stats).toHaveTextContent('Objects');
    expect(stats).toHaveTextContent('Arrays');
  });
});
