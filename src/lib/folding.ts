export interface FoldRegion {
  /** 0-based index of the header line (stays visible when folded). */
  start: number;
  /** 0-based index of the last line belonging to the folded block. */
  end: number;
}

function leadingIndent(line: string): number {
  const m = line.match(/^[ \t]*/);
  return m ? m[0].length : 0;
}

function isBlank(line: string): boolean {
  return line.trim() === '';
}

/**
 * Computes foldable regions from indentation. A line is a fold header when the
 * lines that follow are more deeply indented; the region runs until indentation
 * returns to the header's level (blank lines do not break a region).
 */
export function computeFoldRegions(text: string): FoldRegion[] {
  if (text === '') return [];
  const lines = text.split(/\r?\n/);
  const n = lines.length;
  const regions: FoldRegion[] = [];

  for (let i = 0; i < n; i++) {
    if (isBlank(lines[i])) continue;
    const base = leadingIndent(lines[i]);
    let lastDeeper = -1;
    for (let m = i + 1; m < n; m++) {
      if (isBlank(lines[m])) continue;
      if (leadingIndent(lines[m]) > base) lastDeeper = m;
      else break;
    }
    if (lastDeeper > i) regions.push({ start: i, end: lastDeeper });
  }
  return regions;
}

/** Lines hidden by the currently folded headers (the headers themselves stay visible). */
export function computeHiddenLines(regions: FoldRegion[], folded: Set<number>): Set<number> {
  const hidden = new Set<number>();
  for (const r of regions) {
    if (folded.has(r.start)) {
      for (let l = r.start + 1; l <= r.end; l++) hidden.add(l);
    }
  }
  return hidden;
}
