'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, MOTION_QUERIES } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { withEmphasis } from '../paragraph';
import { gsapEase } from '@/lib/motion-tokens';

/**
 * A paragraph beside its own `emphasis` words set large (Domestic Violence: "emotional, mental,
 * psychological, verbal or any form of harassment"). Each word comes into focus as it scrolls up
 * the screen (scrubbed: sharp and full strength from two thirds of the way up, so every word is
 * readable once passed). On desktops the paragraph holds still beside the words for a short while
 * (the page's one sticky part), and pointing at or focusing a word softly lights the same word in
 * the paragraph: decoration only, the paragraph says everything.
 *
 * The words are the content's own (`emphasis`), in its order; the first letter is capitalised by
 * CSS. Server HTML is the final state: every word sharp, nothing lit.
 */
export function FormsOfAbuse({
  heading,
  paragraph,
  words,
  className,
}: {
  heading: ReactNode;
  paragraph: string;
  words: readonly string[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Words take focus on desktops only, where the paragraph is beside them to light up.
  useEffect(() => {
    const query = window.matchMedia(MOTION_QUERIES.isDesktop);
    const update = () => {
      setDesktop(query.matches);
      if (!query.matches) setActive(null);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Light the same word in the paragraph (matched by its text, case ignored).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const mark of el.querySelectorAll<HTMLElement>('[data-forms-paragraph] [data-emphasis]')) {
      const on = active !== null && mark.textContent?.toLowerCase() === active.toLowerCase();
      mark.toggleAttribute('data-active', on);
    }
  }, [active]);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          el.querySelectorAll('[data-forms-word]').forEach((word) => {
            gsap.fromTo(
              word,
              { opacity: 0.16, filter: 'blur(6px)' },
              {
                opacity: 1,
                filter: 'blur(0px)',
                ease: gsapEase.linear,
                scrollTrigger: { trigger: word, start: 'top 88%', end: 'top 62%', scrub: 0.8 },
              },
            );
          });
        },
      }).revert;
    },
    { scope: ref },
  );

  const on = (word: string) => () => {
    if (desktop) setActive(word);
  };
  const off = () => setActive(null);

  return (
    <div
      ref={ref}
      className={cn('grid gap-12 lg:grid-cols-12 lg:gap-x-16', className)}
      data-forms=""
    >
      <div className="lg:col-span-6">
        <div className="flex flex-col gap-10 lg:[@media(min-height:46rem)]:sticky lg:[@media(min-height:46rem)]:top-[calc(var(--header-visible-h)+3rem)]">
          {heading}
          <p
            data-forms-paragraph=""
            className="max-w-[60ch] text-[clamp(1.25rem,1.9vw,1.625rem)] leading-[1.6] text-fg/90"
          >
            {withEmphasis(paragraph, words)}
          </p>
        </div>
      </div>

      <ul
        className="flex flex-col gap-3 sm:gap-5 lg:col-span-6 lg:gap-0 lg:pt-[18svh] lg:pb-[8svh]"
        onMouseLeave={off}
      >
        {words.map((word) => (
          <li
            key={word}
            data-forms-word=""
            data-active={active === word ? '' : undefined}
            tabIndex={desktop ? 0 : undefined}
            onMouseEnter={on(word)}
            onFocus={on(word)}
            onBlur={off}
            className={cn(
              'font-display text-[clamp(2.5rem,7vw,5.25rem)] leading-[1] font-semibold tracking-[-0.025em] text-fg',
              'rounded-md transition-colors duration-700 ease-out motion-reduce:transition-none lg:flex lg:min-h-[18svh] lg:items-center',
              'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra data-[active]:text-accent-fg',
            )}
          >
            <span className="block first-letter:uppercase">{word}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
