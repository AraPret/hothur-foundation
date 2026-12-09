'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion } from '@/lib/motion';
import { stagger as staggerTokens } from '@/lib/motion-tokens';

export interface RevealProps {
  children: ReactNode;
  /** Animate each direct child in turn. true = the cards stagger (0.1s), or pass seconds. */
  stagger?: boolean | number;
  /** Starting offset in px. Default 40. */
  y?: number;
  delay?: number;
  /** ScrollTrigger start. Default 'top 85%'. */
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
      createResponsiveMotion(el, {
        desktop: () => {
          const targets = stagger ? Array.from(el.children) : el;
          gsap.from(targets, {
            y,
            opacity: 0,
            delay,
            stagger: stagger === true ? staggerTokens.cards : stagger || 0,
            scrollTrigger: { trigger: el, start, once: true },
          });
        },
      });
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
