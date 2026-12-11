'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { stagger as staggerTokens } from '@/lib/motion-tokens';

export interface RevealProps {
  children: ReactNode;
  /** Animate each direct child in turn. true = the cards stagger (0.1s), or pass seconds. */
  stagger?: boolean | number;
  /** Starting offset in px. Default 40. */
  y?: number;
  delay?: number;
  /** Where on the screen it starts. Default 'top 85%'. */
  start?: string;
  as?: 'div' | 'section' | 'ul' | 'ol';
  className?: string;
}

/** Fades and slides content up (y 40 → 0, opacity 0 → 1) when it scrolls into view. */
export function Reveal({
  children,
  stagger = false,
  y = 40,
  delay = 0,
  start = 'top 85%',
  as: Tag = 'div',
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const targets = stagger ? Array.from(el.children) : el;
          const tween = gsap.from(targets, {
            paused: true,
            y,
            opacity: 0,
            delay,
            stagger: stagger === true ? staggerTokens.cards : stagger || 0,
          });
          return whenReached(el, start, () => tween.play());
        },
      }).revert;
    },
    { scope: ref, dependencies: [stagger, y, delay, start], revertOnUpdate: true },
  );

  return (
    // Tag is one of a few block elements; the ref type is shared.
    <Tag ref={ref as React.Ref<never>} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
