import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ComparePage } from '../ComparePage';

function paste(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('ComparePage', () => {
  it('reports differences between two documents', () => {
    render(<ComparePage />);
    paste('Left JSON', '{"a":1,"b":2}');
    paste('Right JSON', '{"a":1,"b":9}');
    const report = screen.getByLabelText('Diff report');
    expect(report.querySelectorAll('[data-diff-entry]').length).toBe(1);
    expect(report).toHaveTextContent('~ $.b');
    expect(screen.getByText('~1')).toBeInTheDocument(); // one changed in summary
  });

  it('shows equivalence when documents match', () => {
    render(<ComparePage />);
    paste('Left JSON', '{"a":1}');
    paste('Right JSON', '{"a":1}');
    expect(screen.getByLabelText('Diff report')).toHaveTextContent(/No differences/);
  });

  it('ignores array order when the option is checked', () => {
    render(<ComparePage />);
    paste('Left JSON', '[1,2,3]');
    paste('Right JSON', '[3,2,1]');
    expect(screen.getByLabelText('Diff report').querySelectorAll('[data-diff-entry]').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByLabelText('Ignore array order'));
    expect(screen.getByLabelText('Diff report')).toHaveTextContent(/No differences/);
  });

  it('flags invalid JSON in a panel', () => {
    render(<ComparePage />);
    paste('Left JSON', '{bad}');
    paste('Right JSON', '{"a":1}');
    expect(screen.getByRole('status')).toHaveTextContent(/Left is invalid JSON/);
  });
});
