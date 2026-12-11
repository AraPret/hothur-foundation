'use client';

import { ArrowRightIcon } from 'lucide-react';
import { useRef } from 'react';

import { CauseCard } from '@/components/cards/CauseCard';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Cause } from '@/content/types';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { createIdleMotion } from '@/lib/motion';

/** Scroll this far towards the next card (in cards) and it carries on there; less returns. */
const SNAP_AFTER = 0.12;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Our causes (master plan §6.1, item 5). It starts as a native swipeable row, which is all that
 * phones, reduced motion and no-JS ever get. On desktop GSAP pins it and turns vertical scrolling
 * into horizontal movement, snapping to each card; `data-pinned` switches the layout.
 */
export function CausesScroller({ causes }: { causes: Cause[] }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const { scrollTo } = useLenis();
  const last = causes.length - 1;

  const showProgress = (progress: number) => {
    const p = gsap.utils.clamp(0, 1, progress);
    if (bar.current) bar.current.style.transform = `scaleX(${(p * last + 1) / causes.length})`;
    if (label.current) label.current.textContent = pad(Math.round(p * last) + 1);
  };

  useGSAP(
    () => {
      const motion = createIdleMotion(root.current, {
        desktop: () => {
          const pinned = pin.current;
          const row = track.current;
          const view = scroller.current;
          if (!pinned || !row || !view) return;
          view.scrollLeft = 0;
          pinned.setAttribute('data-pinned', ''); // before measuring
          const distance = () => row.offsetWidth - view.clientWidth;

          const slide = gsap.to(row, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pinned,
              start: 'top top',
              end: () => `+=${distance()}`,
              pin: true,
              refreshPriority: 1, // it adds height: measure it before whatever is below
              scrub: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => showProgress(self.progress),
            },
          });
          const st = slide.scrollTrigger;
          trigger.current = st ?? null;

          // Snap to a card when scrolling stops. Through Lenis rather than ScrollTrigger's own
          // `snap`: two things moving the page at once fight, and the visitor gets pulled back.
          let resting = 0; // the card we last settled on
          const settle = () => {
            if (!st) return;
            const position = ((window.scrollY - st.start) / (st.end - st.start)) * last;
            if (position <= 0 || position >= last) {
              resting = position <= 0 ? 0 : last;
              return;
            }
            const moved = position - resting;
            if (Math.abs(moved) >= SNAP_AFTER) {
              resting =
                moved > 0 ? Math.ceil(position - SNAP_AFTER) : Math.floor(position + SNAP_AFTER);
            }
            const y = st.start + ((st.end - st.start) * resting) / last;
            if (Math.abs(y - window.scrollY) > 2) {
              scrollTo(y, { duration: 0.7, easing: (t) => 1 - (1 - t) ** 3 });
            }
          };
          ScrollTrigger.addEventListener('scrollEnd', settle);

          // The photos drift inside their cards as the row passes.
          for (const media of gsap.utils.toArray<HTMLElement>('[data-card-media]', row)) {
            gsap.fromTo(
              media,
              { xPercent: -4 },
              {
                xPercent: 4,
                ease: 'none',
                scrollTrigger: {
                  trigger: media.closest('article'),
                  containerAnimation: slide,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              },
            );
          }

          return () => {
            ScrollTrigger.removeEventListener('scrollEnd', settle);
            pinned.removeAttribute('data-pinned');
            trigger.current = null;
          };
        },
        mobile: () => {}, // native scrolling
      });
      return motion.revert;
    },
    { scope: root, dependencies: [causes.length, scrollTo] },
  );

  /** Tabbing to a card brings it into view. Natively the browser does this by itself. */
  const onCardFocus = (event: React.FocusEvent, index: number) => {
    const st = trigger.current;
    if (!st || !event.target.matches(':focus-visible')) return;
    scrollTo(st.start + ((st.end - st.start) * index) / last);
  };

  return (
    <Section
      ref={root}
      id="causes"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="causes-heading"
    >
      <Container className="pt-16 pb-10 md:pt-24 xl:pt-32">
        <SectionHeading
          id="causes-heading"
          eyebrow="Our causes"
          title={['FIVE FIGHTS', 'WE WILL NOT', 'GIVE UP']}
          highlight="NOT"
          animate
          description="Violence against women and girls takes many forms. These are the five we stand against."
        />
      </Container>

      <div
        ref={pin}
        className="group/pin flex flex-col justify-center gap-6 pb-16 data-[pinned]:h-svh data-[pinned]:pt-header data-[pinned]:pb-6 md:pb-24"
      >
        {/* clip, not hidden: focusing a card must not scroll this sideways behind GSAP's back. */}
        <div
          ref={scroller}
          onScroll={(event) => {
            const el = event.currentTarget;
            showProgress(el.scrollLeft / (el.scrollWidth - el.clientWidth));
          }}
          className="snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain group-data-[pinned]/pin:snap-none group-data-[pinned]/pin:overflow-clip"
        >
          <div
            ref={track}
            className="flex w-max gap-4 px-4 md:px-8 lg:gap-8 lg:px-16 group-data-[pinned]/pin:[&>*]:h-[min(70svh,calc(100svh-var(--header-h)-7rem))] group-data-[pinned]/pin:[&>*]:min-h-0"
          >
            {causes.map((cause, i) => (
              <div key={cause.slug} className="contents" onFocus={(event) => onCardFocus(event, i)}>
                <CauseCard cause={cause} number={i + 1} />
              </div>
            ))}
          </div>
        </div>

        <Container className="flex items-center gap-5">
          <div aria-hidden="true" className="h-[3px] flex-1 overflow-hidden rounded-pill bg-fg/10">
            <div
              ref={bar}
              className="h-full origin-left bg-grad-tricolour"
              style={{ transform: `scaleX(${1 / causes.length})` }}
            />
          </div>
          <p aria-hidden="true" className="text-small text-fg-muted tabular-nums">
            <span ref={label}>01</span> — {pad(causes.length)}
          </p>
          <p
            aria-hidden="true"
            className="flex items-center gap-1.5 text-small text-fg-muted group-data-[pinned]/pin:hidden"
          >
            Swipe <Icon icon={ArrowRightIcon} size={14} />
          </p>
        </Container>
      </div>
    </Section>
  );
}
