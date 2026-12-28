'use client';

import { useRef, useState } from 'react';

import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { Reveal } from '@/components/motion/Reveal';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { causeNumber } from '../accent';
import { withEmphasis } from '../paragraph';
import type { Topic } from './topics';

/**
 * Several headed sections read side by side with a list of them. On desktop the list stays
 * beside the text and marks the topic being read; on phones it becomes a compact sticky row of
 * links above the stacked sections. Every word stays visible: the list only helps navigate. The
 * links are ordinary #anchors, so they work without JavaScript too.
 */
export function TopicExplorer({ topics, label }: { topics: Topic[]; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useLenis();

  // Which topic is being read: the one crossing the middle of the screen. Position tracking, not
  // animation, so it also runs with reduced motion.
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const track = () => {
        el.querySelectorAll<HTMLElement>('[data-topic]').forEach((article, i) => {
          ScrollTrigger.create({
            trigger: article,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => {
              if (self.isActive) setActive(i);
            },
            // Back above the topics (even by a jump): the first one is next.
            onLeaveBack: i === 0 ? () => setActive(0) : undefined,
          });
        });
      };
      const motion = createResponsiveMotion(el, { desktop: track, reduced: track });
      return () => motion.revert();
    },
    { scope: root, dependencies: [topics.length] },
  );

  const go = (event: React.MouseEvent<HTMLAnchorElement>, index: number, id: string) => {
    const target = document.getElementById(id);
    if (!target) return; // let the browser follow the anchor
    event.preventDefault();
    event.stopPropagation(); // Lenis' own anchor handling would scroll a second time
    // Land under the header and, on phones, under the sticky topic row too.
    const header =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
      ) || 88;
    const stickyRow = window.matchMedia('(min-width: 1024px)').matches
      ? 0
      : (nav.current?.offsetHeight ?? 0);
    scrollTo(target, { offset: -(header + stickyRow + 16) });
    setActive(index);
    history.replaceState(history.state, '', `#${id}`);
    // Keyboard and screen reader users continue reading from the topic.
    target.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className="lg:grid lg:grid-cols-12 lg:gap-16">
      <nav
        ref={nav}
        aria-label={label}
        className={cn(
          // Phones and tablets: a slim sticky row under the header.
          'sticky top-header-visible z-30 -mx-4 border-b bg-bg/90 px-4 py-2 backdrop-blur-md md:-mx-8 md:px-8',
          // Desktop: a list beside the text.
          'lg:top-[calc(var(--header-visible-h)+3rem)] lg:col-span-4 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none',
        )}
      >
        <ol className="flex gap-1.5 lg:flex-col lg:gap-1 lg:border-l lg:border-border">
          {topics.map((topic, i) => {
            const current = i === active;
            return (
              <li key={topic.id}>
                <a
                  href={`#${topic.id}`}
                  aria-current={current ? 'true' : undefined}
                  onClick={(event) => go(event, i, topic.id)}
                  className={cn(
                    'group/topic relative flex min-h-11 items-center gap-3 rounded-pill px-3.5 text-small whitespace-nowrap text-fg-muted transition-colors duration-300',
                    'hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra',
                    'aria-[current]:bg-fg/8 aria-[current]:text-fg',
                    // Desktop: larger type, an accent bar on the list's line instead of a chip.
                    'lg:-ml-px lg:min-h-14 lg:rounded-none lg:border-l-2 lg:border-transparent lg:pl-6 lg:text-h4 lg:whitespace-normal',
                    'lg:aria-[current]:border-[var(--a1)] lg:aria-[current]:bg-transparent',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="hidden font-display text-small text-fg-muted tabular-nums lg:inline"
                  >
                    {causeNumber(i + 1)}
                  </span>
                  <span className="lg:font-display">{topic.heading}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-10 flex max-w-[66ch] flex-col gap-20 lg:col-span-8 lg:mt-0 lg:gap-28">
        {topics.map((topic, i) => (
          <article
            key={topic.id}
            id={topic.id}
            data-topic=""
            aria-labelledby={`${topic.id}-heading`}
            // Native anchor jumps (no JS): clear the sticky topic row on phones.
            className="scroll-mt-20 lg:scroll-mt-8"
          >
            <Reveal y={16}>
              <p
                aria-hidden="true"
                className="font-display text-body-l text-accent-fg tabular-nums"
              >
                {causeNumber(i + 1)}
              </p>
              <h3
                id={`${topic.id}-heading`}
                tabIndex={-1}
                className="mt-2 text-h1 text-fg focus:outline-none"
              >
                {topic.heading}
              </h3>
            </Reveal>
            <div className="mt-8 flex flex-col gap-6">
              {topic.paragraphs.map((paragraph, p) => (
                <Reveal key={p} y={16} start="top 90%">
                  <p className="max-w-[62ch] text-cause-body text-fg/85">
                    {withEmphasis(paragraph, topic.emphasis)}
                  </p>
                </Reveal>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
