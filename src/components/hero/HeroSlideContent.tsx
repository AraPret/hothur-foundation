'use client';

import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';

import { Magnetic } from '@/components/motion/Magnetic';
import { usePreloader } from '@/components/preloader/PreloaderContext';
import { buttonVariants } from '@/components/ui/button-variants';
import { HeadingLines } from '@/components/ui/heading-lines';
import type { HeroSlide } from '@/content/types';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion } from '@/lib/motion';
import { duration } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

const HEADLINE = 'hero-headline mt-3 text-display-xl text-brand-ivory lg:mt-4';

/**
 * One slide's text. It is plain, ready HTML until `animate` turns true, then plays its entrance on
 * those same elements. (Swapping in new ones after the preloader would make the browser count the
 * text as the page's largest content arriving late, ruining LCP.)
 */
function SlideText({ slide, animate }: { slide: HeroSlide; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!animate) return;
      createResponsiveMotion(ref.current, {
        desktop: () => {
          const split = SplitText.create('h2', {
            type: 'lines,words,chars',
            mask: 'lines',
            autoSplit: true,
            aria: 'auto',
            onSplit: (self) =>
              gsap.from(self.chars, { yPercent: 110, duration: duration.slow, stagger: 0.03 }),
          });
          gsap.from('[data-rise="eyebrow"]', { y: 16, opacity: 0 });
          // The subline follows the headline by 0.15s, the button by 0.3s.
          gsap.from('[data-rise="late"]', { y: 24, opacity: 0, delay: 0.15, stagger: 0.15 });
          return () => split.revert();
        },
      });
    },
    { scope: ref, dependencies: [animate], revertOnUpdate: true },
  );

  // A hashtag is one word: keep it on one line (the saffron span would let it break).
  const headline = cn(
    HEADLINE,
    slide.headline.includes(' ') ? 'max-w-[16ch]' : 'whitespace-nowrap',
  );
  const longest = Math.max(...slide.headline.split(/\s+/).map((word) => word.length));

  return (
    <div ref={ref} style={{ '--longest': longest } as CSSProperties}>
      <p className="text-eyebrow" data-rise="eyebrow">
        {slide.eyebrow}
      </p>
      <h2 className={headline}>
        <HeadingLines text={slide.headline} highlight={slide.highlightWord} />
      </h2>
      <p
        data-rise="late"
        className="mt-3 max-w-[46ch] text-small text-brand-ivory/90 [text-shadow:0_1px_12px_rgb(7_11_31/0.6)] sm:text-body-l lg:mt-5"
      >
        {slide.subline}
      </p>
      <div data-rise="late" className="mt-5 lg:mt-7">
        <Magnetic>
          <Link
            href={slide.cta.href}
            data-cursor={slide.cta.label === 'Donate' ? 'Donate' : undefined}
            data-hero-hold=""
            className={cn(
              buttonVariants({ variant: 'primary', size: 'lg' }),
              'pointer-events-auto',
            )}
          >
            {slide.cta.label}
          </Link>
        </Magnetic>
        {/* "Watch our story" joins here once the video exists. */}
      </div>
    </div>
  );
}

/**
 * Text of the active slide. Only one slide's text is ever in the document, so assistive tech never
 * meets the other twelve. On change the old text slides up and fades (0.4s), then the new rises in.
 * The first slide waits for the preloader to finish.
 */
export function HeroSlideContent({ slides, index }: { slides: HeroSlide[]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(index);
  const { isDone, locked } = usePreloader();

  useGSAP(
    () => {
      if (shown === index) {
        gsap.set(ref.current, { clearProps: 'all' });
        return;
      }
      gsap.to(ref.current, {
        y: -24,
        opacity: 0,
        duration: prefersReducedMotion() ? 0 : 0.4,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => setShown(index),
      });
    },
    { dependencies: [index, shown] },
  );

  const slide = slides[shown];
  if (!slide) return null;

  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="slide"
      aria-label={`${shown + 1} of ${slides.length}`}
      // Under the preloader, hide the text so the reveal doesn't show it before its entrance.
      className={cn(locked && !isDone && 'opacity-0')}
    >
      <SlideText key={slide.id} slide={slide} animate={isDone} />
    </div>
  );
}
