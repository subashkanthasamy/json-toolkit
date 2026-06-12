import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FoldingViewer } from '../FoldingViewer';

const NESTED = '{\n  "a": {\n    "b": 1\n  }\n}'; // 5 lines, headers at line 1 and line 2

function visibleLines(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('[data-fold-line]')).map((e) => e.textContent ?? '');
}

describe('FoldingViewer', () => {
  it('renders every line when nothing is folded', () => {
    const { container } = render(<FoldingViewer text={NESTED} wordWrap />);
    expect(visibleLines(container)).toEqual(['{', '  "a": {', '    "b": 1', '  }', '}']);
  });

  it('hides the inner block when its header fold is toggled', () => {
    const { container } = render(<FoldingViewer text={NESTED} wordWrap />);
    fireEvent.click(screen.getByLabelText('Toggle fold at line 2')); // header "  "a": {"
    expect(visibleLines(container)).toEqual(['{', '  "a": { ⋯', '  }', '}']);
  });

  it('Fold all collapses to the top-level header only', () => {
    const { container } = render(<FoldingViewer text={NESTED} wordWrap />);
    fireEvent.click(screen.getByRole('button', { name: 'Fold all' }));
    expect(visibleLines(container)).toEqual(['{ ⋯', '}']);
  });

  it('Unfold all restores every line', () => {
    const { container } = render(<FoldingViewer text={NESTED} wordWrap />);
    fireEvent.click(screen.getByRole('button', { name: 'Fold all' }));
    fireEvent.click(screen.getByRole('button', { name: 'Unfold all' }));
    expect(visibleLines(container)).toEqual(['{', '  "a": {', '    "b": 1', '  }', '}']);
  });

  it('shows no fold toolbar for flat output', () => {
    render(<FoldingViewer text={'{"a":1}'} wordWrap />);
    expect(screen.queryByRole('button', { name: 'Fold all' })).toBeNull();
  });
});
