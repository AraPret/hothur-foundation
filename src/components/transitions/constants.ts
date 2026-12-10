/** Tricolour Wipe timings in seconds (master plan §4.5). */
const band = 0.6;
const stagger = 0.06;

export const WIPE = {
  band,
  stagger,
  total: band + 2 * stagger,
  /** The bands cover the whole screen from about here; the new page fades up from behind them. */
  covered: 0.36,
} as const;
