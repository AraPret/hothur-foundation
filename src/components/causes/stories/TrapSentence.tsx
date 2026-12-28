'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { ACCENT } from '../accent';
import { cutAtPhrases } from './trafficking-parts';
import { relative, useMeasured } from './useMeasured';
import { gsapEase } from '@/lib/motion-tokens';

const WARM = ACCENT.saffron[0];
const COOL = ACCENT.chakra[1];

/** Desktops at least 46rem tall hold the sentence still for a short while (the page's one). */
const TALL = '(min-height: 46rem)';

interface Geometry {
  width: number;
  height: number;
  /** One thread per route: under the words, along the line, out to the promise. */
  threads: string[];
  /** Where the threads meet, just before the promise. */
  end: { x: number; y: number };
  /** The grid's lines, the farthest from the promise first. */
  grid: string[];
}

/** Positions of the routes and the promise inside the stage (desktop; see useMeasured). */
function measure(stage: HTMLElement): Geometry | null {
  const lead = stage.querySelector('[data-trap-lead]');
  const promise = stage.querySelector('[data-destination-text]')?.getClientRects()[0];
  if (!lead || !promise) return null;
  const box = stage.getBoundingClientRect();
  const end = relative(box, promise.left - 18, promise.top + promise.height / 2);
  const gutter = Math.round(lead.getBoundingClientRect().right - box.left + 20);

  // Routes that end on the same line run a few pixels apart and bend at different points, so
  // each thread stays visible until they meet.
  const used: number[] = [];
  const threads = [...stage.querySelectorAll('[data-route]')].flatMap((route, i) => {
    const rects = route.getClientRects();
    const last = rects[rects.length - 1];
    if (!last) return [];
    const start = relative(box, last.left, last.bottom + 3);
    const y = start.y + 6 * used.filter((u) => Math.abs(u - start.y) < 3).length;
    used.push(start.y);
    const bend = Math.round(end.x > gutter + 40 ? (gutter + end.x) / 2 : gutter + 40) + i * 10;
    return [`M${start.x} ${y}H${gutter + i * 10}C${bend} ${y} ${bend} ${end.y} ${end.x} ${end.y}`];
  });

  const width = Math.round(box.width);
  const height = Math.round(box.height);
  const lines = [
    ...Array.from({ length: 9 }, (_, i) => {
      const x = Math.round(((i + 1) / 10) * width);
      return { d: `M${x} 0V${height}`, far: Math.abs(x - end.x) };
    }),
    ...Array.from({ length: 5 }, (_, i) => {
      const y = Math.round(((i + 1) / 6) * height);
      return { d: `M0 ${y}H${width}`, far: Math.abs(y - end.y) * (width / height) };
    }),
  ];
  const grid = lines.sort((a, b) => b.far - a.far).map((line) => line.d);
  return { width, height, threads, end, grid };
}

/**
 * The promise and the trap. The sentence is shown whole, in one paragraph: the routes a recruiter
 * uses (`routes`) are marked where they stand, and the end of the sentence, what the migrants
 * believe they are getting (`destination`), is set apart in warm light.
 *
 * Desktop: a thin thread runs from each route, under it and along its line, then bends to one
 * point before the promise. As the visitor scrolls on (scrubbed, held still for a short while on
 * screens at least 46rem tall), the warm light cools to chakra blue and the lines close into a grid
 * across the stage. Phones: a simple vertical sequence, no pinning: the sentence, three short lines
 * meeting below it, then the promise, cooling as it passes.
 *
 * Every line is decorative (aria-hidden) and drawn with DrawSVG; only opacity and stroke change.
 * The server HTML is the final state (cooled, lines drawn); without JavaScript the desktop threads
 * are not drawn, as they need the words' positions.
 */
export function TrapSentence({
  heading,
  before,
  routes,
  destination,
  after,
  of,
  className,
}: {
  heading: ReactNode;
  /** The sentence up to the promise, with the routes in it. */
  before: string;
  routes: readonly string[];
  destination: string;
  /** What follows the promise (the full stop). */
  after: string;
  /** The paragraph's position in the body (`data-part-of`). */
  of: number;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const geometry = useMeasured(stage, measure);

  useGSAP(
    () => {
      const el = stage.current;
      if (!el || !track.current) return;
      const warm = el.querySelector('[data-glow="warm"]');
      const cool = el.querySelector('[data-glow="cool"]');
      const promise = () =>
        gsap
          .timeline()
          .fromTo(warm, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
          .to(warm, { opacity: 0, duration: 0.8 }, 1)
          .from(cool, { opacity: 0, duration: 0.8 }, 1);

      return createLazyMotion(track.current, {
        desktop: () => {
          const threads = el.querySelectorAll('[data-thread]');
          if (threads.length === 0) return; // not measured yet
          const tall = window.matchMedia(TALL).matches;
          const tl = gsap.timeline({
            defaults: { ease: gsapEase.linear },
            scrollTrigger: {
              trigger: track.current,
              start: tall ? 'top 15%' : 'top 70%',
              end: tall ? 'bottom bottom' : 'bottom 45%',
              scrub: 0.6,
            },
          });
          const meet = el.querySelector('[data-thread-end]');
          tl.from(threads, { drawSVG: 0, duration: 1, stagger: 0.15 }, 0)
            .from(meet, { opacity: 0, duration: 0.2 }, 1.1)
            .add(promise(), 1)
            .from([...threads, meet], { stroke: WARM, duration: 0.8 }, 2)
            .from(
              el.querySelectorAll('[data-grid-line]'),
              { drawSVG: 0, duration: 0.9, stagger: 0.05 },
              2.1,
            )
            .to({}, { duration: 0.3 });
        },
        mobile: () => {
          const lines = el.querySelectorAll('[data-connector-line]');
          const tl = gsap.timeline({
            defaults: { ease: gsapEase.linear },
            scrollTrigger: {
              trigger: el.querySelector('[data-trap-sentence]'),
              start: 'top 75%',
              end: 'bottom 35%',
              scrub: 0.6,
            },
          });
          tl.from(lines, { drawSVG: 0, duration: 1, stagger: 0.12 }, 0)
            .add(promise(), 0.8)
            .from(
              el.querySelectorAll('[data-connector-line], [data-connector-end]'),
              { stroke: WARM, duration: 0.8 },
              1.8,
            );
        },
      }).revert;
    },
    { scope: stage, dependencies: [geometry], revertOnUpdate: true },
  );

  return (
    <div
      ref={track}
      data-trap-track=""
      className={cn(
        'motion-reduce:!min-h-0 lg:[@media(min-height:46rem)]:min-h-[170svh]',
        className,
      )}
    >
      <div
        ref={stage}
        data-trap-stage=""
        className="relative isolate lg:transition-[top] lg:duration-400 lg:[@media(min-height:46rem)]:sticky lg:[@media(min-height:46rem)]:top-[calc(var(--header-visible-h)+2rem)]"
      >
        {geometry && (
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
          >
            <g fill="none" strokeWidth={1} style={{ stroke: COOL }} strokeOpacity={0.2}>
              {geometry.grid.map((d) => (
                <path key={d} d={d} data-grid-line="" />
              ))}
            </g>
            <g fill="none" strokeWidth={1.25} strokeLinecap="round" strokeOpacity={0.85}>
              {geometry.threads.map((d) => (
                <path key={d} d={d} data-thread="" style={{ stroke: COOL }} />
              ))}
            </g>
            <circle
              data-thread-end=""
              cx={geometry.end.x}
              cy={geometry.end.y}
              r={4.5}
              fill="none"
              strokeWidth={1.5}
              style={{ stroke: COOL }}
            />
          </svg>
        )}

        <div className="flex flex-col gap-10 md:gap-14 lg:[@media(min-height:46rem)]:min-h-[calc(100svh-var(--header-visible-h)-6rem)] lg:[@media(min-height:46rem)]:justify-center">
          {heading}
          <p
            data-part-of={of}
            data-trap-sentence=""
            className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-8"
          >
            <span
              data-trap-lead=""
              className="block text-[clamp(1.375rem,2.5vw,2.25rem)] leading-[1.55] text-fg/85 lg:col-span-7"
            >
              {cutAtPhrases(before, routes).map((piece, i) =>
                typeof piece === 'string' ? (
                  piece
                ) : (
                  <strong
                    key={i}
                    data-route={piece.index}
                    className="font-semibold text-fg underline decoration-[color-mix(in_srgb,var(--a2)_70%,transparent)] decoration-1 underline-offset-[0.28em] lg:no-underline"
                  >
                    {piece.phrase}
                  </strong>
                ),
              )}
            </span>
            {/* Phones and tablets: three short lines meet below the sentence, above the promise. */}
            <span aria-hidden="true" className="my-6 block lg:hidden">
              <svg viewBox="0 0 120 60" focusable="false" className="h-14 w-28 overflow-visible">
                <g fill="none" strokeWidth={1.25} strokeLinecap="round" style={{ stroke: COOL }}>
                  <path data-connector-line="" d="M8 2C8 32 60 26 60 54" />
                  <path data-connector-line="" d="M60 2V54" />
                  <path data-connector-line="" d="M112 2C112 32 60 26 60 54" />
                </g>
                <circle
                  data-connector-end=""
                  cx={60}
                  cy={56}
                  r={3.5}
                  fill="none"
                  strokeWidth={1.25}
                  style={{ stroke: COOL }}
                />
              </svg>
            </span>
            <span
              data-destination=""
              className="relative isolate block lg:col-span-5 lg:col-start-8 lg:pl-10"
            >
              <span
                aria-hidden="true"
                data-glow="warm"
                className="pointer-events-none absolute -inset-x-[10%] -inset-y-[70%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(255_153_51/0.34),transparent)] opacity-0 blur-xl"
              />
              <span
                aria-hidden="true"
                data-glow="cool"
                className="pointer-events-none absolute -inset-x-[10%] -inset-y-[70%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(107_124_255/0.24),transparent)] blur-xl"
              />
              <span
                data-destination-text=""
                className="font-serif text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.25] text-fg italic"
              >
                {destination}
              </span>
              <span className="font-serif text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.25] text-fg italic">
                {after}
              </span>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
