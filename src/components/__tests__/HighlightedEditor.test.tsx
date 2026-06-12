import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HighlightedEditor } from '../HighlightedEditor';

describe('HighlightedEditor', () => {
  it('renders a textarea reflecting the value', () => {
    render(<HighlightedEditor value='{"a":1}' onChange={() => {}} indentUnit="  " wordWrap ariaLabel="JSON input" />);
    expect(screen.getByLabelText('JSON input')).toHaveValue('{"a":1}');
  });

  it('overlay text exactly mirrors the value', () => {
    const { container } = render(
      <HighlightedEditor value='{"a":1}' onChange={() => {}} indentUnit="  " wordWrap ariaLabel="JSON input" />,
    );
    const overlay = container.querySelector('[data-highlight-overlay]')!;
    expect(overlay.textContent).toBe('{"a":1}');
    expect(overlay.querySelectorAll('span').length).toBeGreaterThan(1);
  });

  it('fires onChange when typing', () => {
    const onChange = vi.fn();
    render(<HighlightedEditor value="" onChange={onChange} indentUnit="  " wordWrap ariaLabel="JSON input" />);
    fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{' } });
    expect(onChange).toHaveBeenCalledWith('{');
  });

  it('inserts the indent unit on Tab', () => {
    const onChange = vi.fn();
    render(<HighlightedEditor value="ab" onChange={onChange} indentUnit="  " wordWrap ariaLabel="JSON input" />);
    const ta = screen.getByLabelText('JSON input') as HTMLTextAreaElement;
    ta.setSelectionRange(1, 1);
    fireEvent.keyDown(ta, { key: 'Tab' });
    expect(onChange).toHaveBeenCalledWith('a  b');
  });
});
