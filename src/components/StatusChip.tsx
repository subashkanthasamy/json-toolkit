import { ValidationResult } from '../core/json';

export function StatusChip({ result }: { result: ValidationResult | null }) {
  let bg = 'var(--surface)', border = 'var(--border)', color = 'var(--text-muted)';
  let label = 'Enter JSON to begin';

  if (result?.valid === true) {
    bg = 'var(--ok-bg)'; border = 'var(--ok-border)'; color = 'var(--ok-text)';
    label = 'Valid JSON';
  } else if (result?.valid === false) {
    bg = 'var(--err-bg)'; border = 'var(--err-border)'; color = 'var(--err-text)';
    const p = result.error.position;
    label = `Line ${p.line}, Col ${p.column}: ${result.error.message}`;
  }

  return (
    <span
      role="status"
      style={{
        display: 'inline-block', padding: '4px 10px', borderRadius: 6,
        background: bg, border: `1px solid ${border}`, color, fontSize: 13,
      }}
    >
      {label}
    </span>
  );
}
