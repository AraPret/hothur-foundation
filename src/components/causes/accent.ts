import type { CauseAccent } from '@/content/types';

/**
 * Raw accent colours for each cause: edges, glows, rings and petals. Decorative only: for text use
 * `text-accent-fg` (set by `data-accent`, see globals.css), which resolves to the AA-checked token
 * of whichever theme the text sits in.
 */
export const ACCENT: Record<CauseAccent, [from: string, to: string]> = {
  saffron: ['#FF9933', '#FF9933'],
  violet: ['#7B6FC0', '#7B6FC0'],
  chakra: ['#3B4FD8', '#6B7CFF'],
  green: ['#138808', '#4ADE80'],
  'saffron-violet': ['#FF9933', '#7B6FC0'],
};

/** `style` for an element that uses the accent: `--a1` / `--a2` as raw colours. */
export function accentStyle(accent: CauseAccent) {
  const [from, to] = ACCENT[accent];
  return { '--a1': from, '--a2': to } as React.CSSProperties;
}

/** 1 → "01". */
export const causeNumber = (n: number) => String(n).padStart(2, '0');
