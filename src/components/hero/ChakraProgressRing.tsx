'use client';

import { PauseIcon, PlayIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';

import {
  PETAL_COUNT,
  PETAL_PATH,
  PETAL_STEP_DEG,
  PETALS,
} from '@/components/brand/chakra-geometry';
import { Icon } from '@/components/ui/icon';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/** Where the petals sit, as a percentage of the ring's size from its centre. */
const PETAL_R = 38.5;

export interface ChakraProgressRingProps {
  headlines: string[];
  index: number;
  /** Autoplay is running right now. */
  playing: boolean;
  /** The visitor has pressed pause. */
  paused: boolean;
  onTogglePaused: () => void;
  onSelect: (index: number) => void;
  /** How far through the current slide, 0–1; null when the timer is stopped. */
  getProgress: () => number | null;
  className?: string;
}

/**
 * Slide picker, replacing dots: 24 petals in a ring, the slides spread evenly over them. The outer
 * arc fills with the autoplay timer and freezes while it is paused. The petals are one tab stop;
 * the carousel's arrow keys move between them.
 */
export function ChakraProgressRing({
  headlines,
  index,
  playing,
  paused,
  onTogglePaused,
  onSelect,
  getProgress,
  className,
}: ChakraProgressRingProps) {
  const arc = useRef<SVGCircleElement>(null);
  const petals = useRef<HTMLDivElement>(null);
  const count = headlines.length;
  const petalFor = (i: number) => Math.round((i * PETAL_COUNT) / count) % PETAL_COUNT;
  const mapped = new Set(headlines.map((_, i) => petalFor(i)));

  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const progress = getProgress();
      if (arc.current && progress !== null) {
        arc.current.style.strokeDashoffset = String(1 - progress);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [playing, getProgress]);

  // Arrow keys change the slide: if focus is on a petal, take it along.
  useEffect(() => {
    if (!petals.current?.contains(document.activeElement)) return;
    petals.current.querySelectorAll<HTMLButtonElement>('button')[index]?.focus();
  }, [index]);

  return (
    <div
      data-hero-hold=""
      className={cn('pointer-events-auto relative size-16 lg:size-[88px]', className)}
    >
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full" aria-hidden="true">
        <circle r="48" fill="rgb(7 11 31 / 0.55)" stroke="#FAF7F0" strokeOpacity="0.2" />
        <circle
          ref={arc}
          r="48"
          fill="none"
          className="stroke-saffron"
          strokeWidth="2.5"
          pathLength={1}
          strokeDasharray="1 2"
          strokeDashoffset="1"
          transform="rotate(-90)"
        />
        {PETALS.map(({ index: petal, rotation }) => (
          <path
            key={petal}
            d={PETAL_PATH}
            transform={`rotate(${rotation}) translate(0 -24.5) scale(0.5 0.25)`}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            className={cn(
              'transition-colors duration-300',
              petal === petalFor(index)
                ? 'fill-saffron stroke-saffron'
                : mapped.has(petal)
                  ? 'fill-transparent stroke-brand-ivory/80'
                  : 'fill-transparent stroke-brand-ivory/25',
            )}
          />
        ))}
      </svg>

      <button
        type="button"
        aria-label="Pause slideshow"
        aria-pressed={paused}
        onClick={onTogglePaused}
        className="absolute inset-[19%] flex cursor-pointer items-end justify-center rounded-pill pb-[12%] text-brand-ivory hover:text-saffron focus-visible:outline-2 focus-visible:outline-chakra"
      >
        <Icon icon={paused ? PlayIcon : PauseIcon} className="size-3 lg:size-4" />
      </button>

      {/* Outside the button, so the button's visible content matches its label. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[34%] text-center text-[9px] leading-none font-semibold text-brand-ivory tabular-nums lg:text-xs lg:leading-none"
      >
        {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
      </span>

      <div ref={petals} role="group" aria-label="Choose a slide">
        {headlines.map((headline, i) => {
          const angle = (petalFor(i) * PETAL_STEP_DEG * Math.PI) / 180;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}: ${headline}`}
              aria-current={i === index ? 'true' : undefined}
              tabIndex={i === index ? 0 : -1}
              onClick={() => onSelect(i)}
              style={{
                left: `${(50 + PETAL_R * Math.sin(angle)).toFixed(2)}%`,
                top: `${(50 - PETAL_R * Math.cos(angle)).toFixed(2)}%`,
              }}
              className="absolute size-[17%] -translate-1/2 cursor-pointer rounded-pill focus-visible:outline-2 focus-visible:outline-chakra"
            />
          );
        })}
      </div>
    </div>
  );
}
