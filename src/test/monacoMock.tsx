import type { MonacoEditorProps } from '../components/MonacoEditor';

/**
 * jsdom-friendly stand-in for the Monaco editor used in tests. Renders a plain
 * textarea bound to the same value/onChange/ariaLabel so page logic stays testable.
 * Use via: vi.mock('../../components/MonacoEditor', () => import('../../test/monacoMock'))
 */
export default function MonacoEditorMock({ value, onChange, readOnly, ariaLabel }: MonacoEditorProps) {
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      readOnly={readOnly}
      onChange={(e) => onChange?.(e.target.value)}
    />
  );
}
