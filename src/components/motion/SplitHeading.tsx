'use client';

import { useRef, type RefObject } from 'react';

import { HeadingLines } from '@/components/ui/heading-lines';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { createLazyMotion, createResponsiveMotion, whenReached } from '@/lib/motion';
import { duration, stagger } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export type SplitUnit = 'chars' | 'words' | 'lines';

export interface SplitHeadingProps {
  /** Heading text: one line, or stacked lines such as ['A TRADITION', 'OF GIVING']. */
  text: string | readonly string[];
  as?: 'h1' | 'h2' | 'h3';
  /** Which unit rises in. Default 'words'. */
  split?: SplitUnit;
  /** Word or phrase rendered in saffron; the span survives splitting. */
  highlight?: string;
  /** Seconds before the reveal starts. */
  delay?: number;
  /**
   * scroll = play when the heading reaches 85% of the viewport · mount = play immediately ·
   * manual = build a paused timeline and expose it through `timelineRef`.
   */
  trigger?: 'scroll' | 'mount' | 'manual';
  timelineRef?: RefObject<gsap.core.Timeline | null>;
  id?: string;
  className?: string;
}

const STAGGER: Record<SplitUnit, number> = {
  chars: stagger.letters,
  words: stagger.words,
  lines: stagger.cards,
};

/**
 * Masked text reveal (GSAP SplitText). Each char, word or line rises from yPercent 110 inside a
 * line mask. Server and no-JS output is the plain heading. With reduced motion the text is never
 * split. SplitText re-splits on resize and font load (autoSplit) and reverts on unmount.
 */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  split = 'words',
  highlight,
  delay = 0,
  trigger = 'scroll',
  timelineRef,
  id,
  className,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const textKey = typeof text === 'string' ? text : text.join('\n');

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      // Headings revealed by scrolling set themselves up only when they come near.
      const create = trigger === 'scroll' ? createLazyMotion : createResponsiveMotion;
      const motion = create(el, {
        desktop: () => {
          let reached = trigger === 'mount';
          let timeline: gsap.core.Timeline | undefined;
          const splitText = SplitText.create(el, {
            type: 'lines,words,chars',
            mask: 'lines',
            autoSplit: true,
            // Accessible name stays the plain sentence; the split pieces are aria-hidden.
            aria: 'auto',
            onSplit(self) {
              const tl = gsap.timeline({ paused: !reached, delay });
              timeline = tl;
              tl.from(self[split], {
                yPercent: 110,
                duration: duration.slow,
                stagger: STAGGER[split],
              });
              if (timelineRef) timelineRef.current = tl;
              // Returning the timeline lets SplitText carry its progress over when it re-splits.
              return tl;
            },
          });
          const cancel =
            trigger === 'scroll'
              ? whenReached(el, 'top 85%', () => {
                  reached = true; // also plays the timeline of any later re-split
                  timeline?.play();
                })
              : undefined;
          return () => {
            cancel?.();
            splitText.revert();
            if (timelineRef) timelineRef.current = null;
          };
        },
        // reduced: leave the heading untouched.
      });
      return () => motion.revert();
    },
    { scope: ref, dependencies: [split, trigger, delay, highlight, textKey], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={cn('split-heading', className)}>
      <HeadingLines text={text} highlight={highlight} />
    </Tag>
  );
}
