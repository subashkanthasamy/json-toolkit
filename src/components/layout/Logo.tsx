interface LogoProps {
  /** Tile size in px. */
  size?: number;
  /** Show the "Jsonova" wordmark next to the mark. */
  showWordmark?: boolean;
}

/**
 * Jsonova brand mark: a small node graph (one parent linking to two children)
 * — a crafted nod to JSON's tree structure. Flat accent tile, no gradient.
 */
export function Logo({ size = 26, showWordmark = true }: LogoProps) {
  const glyph = Math.round(size * 0.62);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, fontWeight: 600, fontSize: 14, letterSpacing: '-0.01em' }}>
      <span
        aria-hidden
        style={{
          display: 'grid', placeItems: 'center', width: size, height: size,
          borderRadius: Math.round(size * 0.3), background: 'var(--primary)',
          boxShadow: '0 1px 2px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
        }}
      >
        <svg width={glyph} height={glyph} viewBox="0 0 24 24" fill="none" role="img" aria-label="Jsonova">
          <path d="M5.5 12 L18.5 6 M5.5 12 L18.5 18" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" opacity="0.92" />
          <circle cx="5.5" cy="12" r="2.7" fill="#fff" />
          <circle cx="18.5" cy="6" r="2.4" fill="#fff" opacity="0.92" />
          <circle cx="18.5" cy="18" r="2.4" fill="#fff" opacity="0.92" />
        </svg>
      </span>
      {showWordmark && <span>Json<span style={{ color: 'var(--primary)' }}>ova</span></span>}
    </span>
  );
}
