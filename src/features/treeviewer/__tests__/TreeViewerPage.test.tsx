import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TreeViewerPage } from '../TreeViewerPage';
import { useDocumentStore } from '../../../store/documentStore';

const writeText = vi.fn().mockResolvedValue(undefined);

beforeEach(() => {
  useDocumentStore.setState({ text: '' });
  writeText.mockClear();
  Object.assign(navigator, { clipboard: { writeText } });
});

function setJson(text: string) {
  useDocumentStore.setState({ text });
}
function rowCount(container: HTMLElement): number {
  return container.querySelectorAll('[data-tree-row]').length;
}
function keys(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('[data-tree-key]')).map((e) => e.textContent ?? '');
}

const NESTED = '{"a":1,"b":{"c":2}}';

describe('TreeViewerPage', () => {
  it('shows the node count and renders the top level with nested containers collapsed', () => {
    setJson(NESTED);
    const { container } = render(<TreeViewerPage />);
    // object(1) + a(1) + b-object(1) + c(1) = 4 nodes
    expect(screen.getByText('4 nodes')).toBeInTheDocument();
    // visible rows: root, a, b (c hidden under collapsed b)
    expect(rowCount(container)).toBe(3);
    expect(keys(container)).toEqual(['a:', 'b:']);
  });

  it('expands a container when its toggle is clicked', () => {
    setJson(NESTED);
    const { container } = render(<TreeViewerPage />);
    fireEvent.click(screen.getByLabelText('Toggle $.b'));
    expect(keys(container)).toEqual(['a:', 'b:', 'c:']);
  });

  it('Expand all reveals every node; Collapse all hides nested ones', () => {
    setJson(NESTED);
    const { container } = render(<TreeViewerPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(rowCount(container)).toBe(4);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(rowCount(container)).toBe(3);
  });

  it('search filters to matching subtrees', () => {
    setJson(NESTED);
    const { container } = render(<TreeViewerPage />);
    fireEvent.change(screen.getByLabelText('Search nodes'), { target: { value: 'c' } });
    // 'a' is filtered out; 'b' kept because it contains matching 'c'
    expect(keys(container)).toEqual(['b:', 'c:']);
  });

  it('copies a node path to the clipboard', () => {
    setJson(NESTED);
    render(<TreeViewerPage />);
    fireEvent.click(screen.getByLabelText('Copy path $.b'));
    expect(writeText).toHaveBeenCalledWith('$.b');
  });

  it('shows a parse-error status for invalid JSON', () => {
    setJson('{"a":1,}');
    render(<TreeViewerPage />);
    expect(screen.getByRole('status')).toHaveTextContent(/Line 1, Col 8/);
  });
});
