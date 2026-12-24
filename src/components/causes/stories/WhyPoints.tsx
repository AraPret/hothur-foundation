'use client';

import { useRef, useState, type PointerEvent } from 'react';

import { cn } from '@/lib/utils';

import { cutAtPhrases } from './trafficking-parts';
import { relative, useHydrated, useMeasured } from './useMeasured';

interface Geometry {
  width: number;
  height: number;
  /** From each point to the sentence's edge, level with the point's word. */
  links: { d: string; end: { x: number; y: number } }[];
  /** The points on each side joined to one another. */
  sides: string[];
}

/** Where the points and their words are (desktop; see useMeasured). */
function measure(root: HTMLElement): Geometry | null {
  const sentence = root.querySelector('[data-why-sentence]');
  if (!sentence) return null;
  const box = root.getBoundingClientRect();
  const text = sentence.getBoundingClientRect();
  const points = [...root.querySelectorAll<HTMLElement>('[data-why-point]')];
  const centres: { x: number; y: number; left: boolean }[] = [];
  const links = points.map((point) => {
    const index = point.dataset.whyPoint;
    const word = root.querySelector(`[data-why-word="${index}"]`)?.getClientRects()[0];
    const p = point.getBoundingClientRect();
    const left = p.right <= text.left;
    const start = relative(box, left ? p.right + 6 : p.left - 6, p.top + p.height / 2);
    centres.push({ ...start, left });
    const end = relative(
      box,
      left ? text.left - 14 : text.right + 14,
      word ? word.top + word.height / 2 : text.top + text.height / 2,
    );
    const bend = Math.round((start.x + end.x) / 2);
    return {
      d: `M${start.x} ${start.y}C${bend} ${start.y} ${bend} ${end.y} ${end.x} ${end.y}`,
      end,
    };
  });
  const side = (left: boolean) => {
    const pts = centres.filter((c) => c.left === left);
    return pts.length > 1 ? [`M${pts.map((c) => `${c.x} ${c.y}`).join('L')}`] : [];
  };
  return {
    width: Math.round(box.width),
    height: Math.round(box.height),
    links,
    sides: [...side(true), ...side(false)],
  };
}

/**
 * Why it happens: the sentence in full, with the conditions it names (`points`, the content's
 * `emphasis`) placed around it as connected points: on desktops three on each side, each joined by
 * a thin line to the sentence, level with its word; on phones and tablets, a neat wrapped row
 * below it.
 *
 * Pointing at, focusing or tapping a point lights its line and the same words in the sentence.
 * The points become buttons (pressed = kept lit) once the script runs, as that is when they do
 * something; in the server HTML they are plain decorative labels hidden from screen readers, and
 * the sentence says everything.
 */
export function WhyPoints({
  sentence,
  points,
  of,
  className,
}: {
  sentence: string;
  points: readonly string[];
  /** The paragraph's position in the body (`data-part-of`). */
  of: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const geometry = useMeasured(ref, measure);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? pinned;

  const half = Math.ceil(points.length / 2);
  const rows = Math.max(half, 1);

  const point = (phrase: string, index: number) => {
    const on = active === index;
    const label = (
      <>
        <span
          aria-hidden="true"
          className={cn(
            'size-2 shrink-0 rounded-full border border-[var(--a2)] transition-[opacity,transform] duration-300 motion-reduce:transition-none',
            on ? 'scale-125 bg-[var(--a2)]' : 'opacity-70',
          )}
        />
        <span className="inline-block first-letter:uppercase">{phrase}</span>
      </>
    );
    const classes = cn(
      'pointer-events-auto inline-flex min-h-11 items-center gap-3 rounded-pill border px-4 text-body text-fg',
      'transition-[border-color,background-color] duration-300 motion-reduce:transition-none',
      on
        ? 'border-[var(--a2)] bg-[color-mix(in_srgb,var(--a2)_14%,transparent)]'
        : 'border-border bg-bg',
      // Desktop: a column of three either side of the sentence.
      index < half ? 'lg:col-start-1 lg:justify-self-end' : 'lg:col-start-3 lg:justify-self-start',
    );
    const row = { gridRowStart: (index % half) + 1 };
    if (!hydrated) {
      return (
        <span key={phrase} data-why-point={index} className={classes} style={row}>
          {label}
        </span>
      );
    }
    const hover = (event: PointerEvent, value: number | null) => {
      if (event.pointerType === 'mouse') setHovered(value);
    };
    return (
      <button
        key={phrase}
        type="button"
        data-why-point={index}
        aria-pressed={pinned === index}
        onClick={() => setPinned((current) => (current === index ? null : index))}
        onPointerEnter={(event) => hover(event, index)}
        onPointerLeave={(event) => hover(event, null)}
        onFocus={() => setHovered(index)}
        onBlur={() => setHovered(null)}
        className={cn(
          classes,
          'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra',
        )}
        style={row}
      >
        {label}
      </button>
    );
  };

  return (
    <div
      ref={ref}
      data-why=""
      className={cn(
        'relative isolate flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)_minmax(0,1fr)] lg:gap-x-16 lg:gap-y-8',
        className,
      )}
      style={{ gridTemplateRows: `repeat(${rows}, auto)` }}
    >
      {geometry && (
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
        >
          <g fill="none" strokeWidth={1} style={{ stroke: 'var(--a2)' }} strokeOpacity={0.22}>
            {geometry.sides.map((d) => (
              <path key={d} d={d} strokeDasharray="2 6" />
            ))}
          </g>
          {geometry.links.map((link, i) => (
            <g
              key={link.d}
              data-why-link={i}
              data-active={active === i ? '' : undefined}
              style={{ stroke: 'var(--a2)' }}
              className="fill-none [stroke-width:1] transition-[stroke-opacity,stroke-width] duration-300 [stroke-opacity:0.28] data-[active]:[stroke-width:1.75] data-[active]:[stroke-opacity:1] motion-reduce:transition-none"
            >
              <path d={link.d} />
              <circle cx={link.end.x} cy={link.end.y} r={3} />
            </g>
          ))}
        </svg>
      )}

      <p
        data-part-of={of}
        data-why-sentence=""
        className="text-[clamp(1.375rem,2.2vw,2rem)] leading-[1.55] text-fg/90 lg:col-start-2 lg:row-span-full lg:row-start-1 lg:self-center"
      >
        {cutAtPhrases(sentence, points).map((piece, i) =>
          typeof piece === 'string' ? (
            piece
          ) : (
            <strong
              key={i}
              data-why-word={piece.index}
              data-active={active === piece.index ? '' : undefined}
              className="rounded-sm font-semibold text-fg underline decoration-[color-mix(in_srgb,var(--a2)_50%,transparent)] decoration-1 underline-offset-[0.28em] transition-[color,background-color] duration-300 data-[active]:bg-[color-mix(in_srgb,var(--a2)_22%,transparent)] data-[active]:text-accent-fg data-[active]:decoration-2 motion-reduce:transition-none"
            >
              {piece.phrase}
            </strong>
          ),
        )}
      </p>

      <div
        {...(hydrated
          ? { role: 'group', 'aria-label': 'Conditions named in the sentence' }
          : { 'aria-hidden': true })}
        className="pointer-events-none flex flex-wrap gap-3 lg:col-span-3 lg:col-start-1 lg:row-span-full lg:row-start-1 lg:grid lg:grid-cols-subgrid lg:grid-rows-subgrid lg:items-center lg:gap-y-8"
      >
        {points.map(point)}
      </div>
    </div>
  );
}
