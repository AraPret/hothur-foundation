import { cn } from '@/lib/utils';

/** A small seeded random generator, so the server and every visit draw the same network. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1200;
const H = 800;

/**
 * The lines of a network over a `cols` × `rows` lattice of slightly displaced points: each point
 * joins some of its neighbours to the right and below, and a few diagonally. Every line has a
 * `rank` (0–1) that decides which ones phones keep.
 */
export function networkLines({ cols, rows, seed }: { cols: number; rows: number; seed: number }) {
  const next = random(seed);
  const point = (c: number, r: number) => ({
    x: Math.round(((c + 0.5) / cols) * W + (next() - 0.5) * (W / cols) * 0.7),
    y: Math.round(((r + 0.5) / rows) * H + (next() - 0.5) * (H / rows) * 0.7),
  });
  const points = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => point(c, r)),
  );
  const lines: { d: string; rank: number }[] = [];
  const join = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    lines.push({ d: `M${a.x} ${a.y}L${b.x} ${b.y}`, rank: next() });
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const here = points[r]![c]!;
      if (c + 1 < cols && next() < 0.72) join(here, points[r]![c + 1]!);
      if (r + 1 < rows && next() < 0.6) join(here, points[r + 1]![c]!);
      if (c + 1 < cols && r + 1 < rows && next() < 0.18) join(here, points[r + 1]![c + 1]!);
    }
  }
  return { lines, points: points.flat() };
}

/**
 * A quiet network of thin chakra-blue lines, the page's visual thread (Trafficking): loose in the
 * hero, closing into a grid in the middle of the page, opening into petals at the end. Pure SVG in
 * the server HTML, decorative (aria-hidden). Phones keep only the share `mobile` of the lines.
 * `[data-network-line]` paths can be drawn on with DrawSVG by the section's motion.
 */
export function LineNetwork({
  cols = 7,
  rows = 5,
  seed = 7,
  mobile = 0.4,
  className,
}: {
  cols?: number;
  rows?: number;
  seed?: number;
  /** The share of lines shown below lg. */
  mobile?: number;
  className?: string;
}) {
  const { lines, points } = networkLines({ cols, rows, seed });
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-line-network=""
      className={cn('pointer-events-none', className)}
    >
      <g fill="none" stroke="var(--a2)" strokeWidth={1} strokeLinecap="round">
        {lines.map((line, i) => (
          <path
            key={i}
            d={line.d}
            data-network-line=""
            className={cn(line.rank >= mobile && 'max-lg:hidden')}
          />
        ))}
      </g>
      <g fill="var(--a2)">
        {points
          .filter((_, i) => i % 3 === 0)
          .map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={2.2}
              className={cn(i % 2 === 1 && 'max-lg:hidden')}
            />
          ))}
      </g>
    </svg>
  );
}
