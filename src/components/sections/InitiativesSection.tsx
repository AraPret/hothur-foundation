'use client';

import { ArrowRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';

import { Counter } from '@/components/motion/Counter';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { buttonVariants } from '@/components/ui/button-variants';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Initiative, Stat } from '@/content/types';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { blurProps } from '@/lib/image';
import { createIdleMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const ACCENT: Record<Initiative['slug'], string> = {
  'hothur-empowers': '#FF9933',
  'hothur-nutrimeals': '#4ADE80',
  'hothur-warriors': '#6B7CFF',
};

/** Scroll per card change, in viewport heights. */
const SCROLL_PER_CARD = 1.1;
/** After the last card, this much (in card changes) before the section lets go. */
const END_HOLD = 0.2;

const pad = (n: number) => String(n + 1).padStart(2, '0');

/** A figure floating over a corner of the photo. */
function StatChip({ stat }: { stat: Stat }) {
  return (
    <div className="flex max-w-[15rem] flex-col gap-1 rounded-card border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-[rgb(7_11_31/0.75)] px-4 py-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md">
      <span className="font-display text-h3 leading-none font-semibold text-[var(--accent)]">
        {stat.display}
      </span>
      <span className="text-xs leading-snug text-fg-muted">{stat.label}</span>
    </div>
  );
}

/**
 * One initiative. Stacked in the page on phones; on desktop the cards lie on top of each other
 * in a pinned stage and scrolling wipes each one in over the last. `data-photo` and the
 * `data-rise` children are what the transition moves.
 */
function InitiativeCard({ initiative, index }: { initiative: Initiative; index: number }) {
  const flip = index % 2 === 1;
  const [first, second] = initiative.stats;
  const titleId = `initiative-${initiative.slug}`;

  return (
    <article
      data-card=""
      aria-labelledby={titleId}
      style={{ '--accent': ACCENT[initiative.slug] } as CSSProperties}
      className="relative isolate overflow-hidden bg-bg py-12 group-data-[pinned]/pin:absolute group-data-[pinned]/pin:inset-0 group-data-[pinned]/pin:flex group-data-[pinned]/pin:items-center group-data-[pinned]/pin:py-0"
    >
      {/* The hashtag, huge and outlined, far behind. */}
      <p
        aria-hidden="true"
        data-drift=""
        className="pointer-events-none absolute top-1/2 left-0 -z-10 hidden -translate-y-1/2 font-display text-[clamp(4.5rem,14vw,13rem)] leading-none font-semibold whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--accent)_30%,transparent)] lg:block"
      >
        {initiative.title} {initiative.title}
      </p>

      <Container className="w-full">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Photo, with figures floating over its corners. */}
          <div className={cn('relative lg:col-span-7', flip && 'lg:order-2')}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-fg/10 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)] lg:aspect-auto lg:h-[min(62svh,560px)]">
              <div data-photo="" className="absolute inset-0">
                <Image
                  src={initiative.image.src}
                  alt={initiative.image.alt}
                  {...blurProps(initiative.image)}
                  fill
                  quality={90}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </div>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]"
              />
            </div>
            {first && (
              <div
                data-rise=""
                className={cn(
                  'absolute -bottom-6 z-10',
                  flip ? '-left-2 lg:-left-8' : '-right-2 lg:-right-8',
                )}
              >
                <StatChip stat={first} />
              </div>
            )}
            {second && (
              <div
                data-rise=""
                className={cn(
                  'absolute -top-6 z-10 hidden sm:block',
                  flip ? '-right-2 lg:-right-6' : '-left-2 lg:-left-6',
                )}
              >
                <StatChip stat={second} />
              </div>
            )}
          </div>

          {/* The story. */}
          <div
            className={cn('flex flex-col items-start gap-4 lg:col-span-5', flip && 'lg:order-1')}
          >
            <p
              data-rise=""
              className="flex items-center gap-3 font-display text-small text-[var(--accent)]"
            >
              <span className="tabular-nums">{pad(index)}</span>
              <span aria-hidden="true" className="h-px w-10 bg-[var(--accent)]" />
              Initiative
            </p>
            <h3
              id={titleId}
              data-rise=""
              className="font-display text-[clamp(1.75rem,2.8vw,2.75rem)] leading-none font-semibold"
            >
              {initiative.title}
            </h3>
            {first && (
              <p data-rise="" className="flex flex-wrap items-baseline gap-x-3">
                <Counter
                  value={first.value}
                  prefix={first.prefix}
                  suffix={first.suffix}
                  decimals={first.decimals}
                  format={first.format}
                  trigger="visible"
                  className="font-display text-h2 leading-none font-semibold text-[var(--accent)]"
                />
                <span className="text-small text-fg">{first.label}</span>
              </p>
            )}
            <div data-rise="" className="flex flex-col gap-3 text-small text-fg-muted">
              {initiative.summary.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <Link
              href={initiative.cta.href}
              data-rise=""
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'lg' }),
                'mt-1 rounded-pill border-[var(--accent)] hover:bg-[var(--accent)] hover:text-brand-navy',
              )}
            >
              {initiative.cta.label}
              <span className="sr-only"> about {initiative.title}</span>
              <Icon icon={ArrowRightIcon} size={18} />
            </Link>
          </div>
        </div>
      </Container>
    </article>
  );
}

/**
 * Our initiatives (master plan §6.1, item 6). On desktop the section pins and scrolling changes
 * the card in place: the next one wipes up over the last while its photo settles and its text
 * rises in, so the page never seems to move. It settles on the nearest card when scrolling stops.
 * Phones and reduced motion get the cards one under the other.
 */
export function InitiativesSection({ initiatives }: { initiatives: Initiative[] }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  /** Scroll position of each card, once pinned (null = not pinned). */
  const stops = useRef<number[] | null>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const { scrollTo } = useLenis();
  const count = initiatives.length;

  useGSAP(
    () => {
      const motion = createIdleMotion(root.current, {
        desktop: () => {
          const stage = pin.current;
          if (!stage || count < 2) return;
          stage.setAttribute('data-pinned', '');
          setPinned(true);

          const cards = gsap.utils.toArray<HTMLElement>('[data-card]', stage);
          const parts = (card: HTMLElement) => ({
            photo: card.querySelector('[data-photo]'),
            rise: card.querySelectorAll('[data-rise]'),
            drift: card.querySelector('[data-drift]'),
          });
          cards.forEach((card, i) => gsap.set(card, { zIndex: i + 1 }));

          const tl = gsap.timeline({ defaults: { ease: 'none' } });
          tl.addLabel('card0', 0);
          cards.forEach((card, i) => {
            const own = parts(card);
            // The outlined hashtag glides for as long as its card is on show.
            const from = Math.max(0, i - 0.2);
            const until = Math.min(i + 1, count - 1 + END_HOLD);
            if (own.drift)
              tl.fromTo(
                own.drift,
                { xPercent: 0 },
                { xPercent: -25, duration: until - from },
                from,
              );
            if (i === 0) return;
            const prev = parts(cards[i - 1]!);
            const at = i - 1;
            tl.to(
              prev.rise,
              { y: -50, opacity: 0, stagger: 0.03, duration: 0.35, ease: 'power1.in' },
              at,
            )
              .to(prev.photo, { scale: 1.12, duration: 1 }, at)
              .fromTo(
                card,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power2.inOut' },
                at + 0.1,
              )
              .fromTo(
                own.photo,
                { scale: 1.25 },
                { scale: 1, duration: 0.9, ease: 'power2.out' },
                at + 0.1,
              )
              .fromTo(
                own.rise,
                { y: 60, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.05, duration: 0.4, ease: 'power2.out' },
                at + 0.5,
              )
              .addLabel(`card${i}`, at + 1);
          });
          // A short hold on the last card before the page moves on.
          tl.to({}, { duration: END_HOLD }, count - 1);

          const st = ScrollTrigger.create({
            trigger: stage,
            start: 'top top',
            end: () => `+=${(count - 1 + END_HOLD) * SCROLL_PER_CARD * window.innerHeight}`,
            pin: true,
            scrub: 0.6,
            animation: tl,
            invalidateOnRefresh: true,
            refreshPriority: 1, // it adds height: measure it before whatever is below
            onUpdate: (self) => {
              const time = self.progress * tl.duration();
              setActive(Math.min(count - 1, Math.round(time)));
            },
            onRefresh: (self) => {
              stops.current = cards.map(
                (_, i) =>
                  self.start + ((self.end - self.start) * tl.labels[`card${i}`]!) / tl.duration(),
              );
            },
          });

          // Settle on the nearest card when scrolling stops (through Lenis: see CausesScroller).
          const settle = () => {
            const points = stops.current;
            const y = window.scrollY;
            // Past the last card the visitor is leaving: let them.
            if (!points || y <= st.start || y >= (points.at(-1) ?? st.end)) return;
            const nearest = points.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
            if (Math.abs(nearest - y) > 2) {
              scrollTo(nearest, { duration: 0.8, easing: (t) => 1 - (1 - t) ** 3 });
            }
          };
          ScrollTrigger.addEventListener('scrollEnd', settle);

          return () => {
            ScrollTrigger.removeEventListener('scrollEnd', settle);
            st.kill();
            tl.kill();
            stage.removeAttribute('data-pinned');
            stops.current = null;
            setPinned(false);
            setActive(0);
          };
        },
        mobile: () => {}, // the cards simply stack
      });
      return motion.revert;
    },
    { scope: root, dependencies: [count, scrollTo] },
  );

  const goTo = (i: number) => {
    const y = stops.current?.[i];
    if (y !== undefined) scrollTo(y, { duration: 1.1 });
  };

  return (
    <Section
      ref={root}
      id="initiatives"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="initiatives-heading"
    >
      <Container className="pt-16 pb-4 md:pt-24 xl:pt-32">
        <SectionHeading
          id="initiatives-heading"
          eyebrow="Our initiatives"
          title={['HASHTAGS THAT', 'BECAME', 'LIFELINES']}
          highlight="LIFELINES"
          animate
        />
      </Container>

      <div
        ref={pin}
        className="group/pin relative pb-12 data-[pinned]:h-svh data-[pinned]:pt-header data-[pinned]:pb-0 md:pb-20"
      >
        <div className="relative group-data-[pinned]/pin:h-[calc(100%-4.5rem)]">
          {initiatives.map((initiative, i) => (
            <InitiativeCard key={initiative.slug} initiative={initiative} index={i} />
          ))}
        </div>

        {/* Where you are among the cards; the dots jump to one. Pinned (desktop) only. */}
        {pinned && (
          <Container className="flex h-[4.5rem] items-center gap-5">
            <div className="flex items-center gap-2">
              {initiatives.map((initiative, i) => (
                <button
                  key={initiative.slug}
                  type="button"
                  aria-label={`Show ${initiative.title}`}
                  aria-current={i === active || undefined}
                  onClick={() => goTo(i)}
                  style={{ '--accent': ACCENT[initiative.slug] } as CSSProperties}
                  className={cn(
                    'h-2 rounded-pill transition-[width,background-color] duration-500 focus-visible:outline-2 focus-visible:outline-offset-2',
                    i === active ? 'w-10 bg-[var(--accent)]' : 'w-2 bg-fg/25 hover:bg-fg/50',
                  )}
                />
              ))}
            </div>
            <p aria-hidden="true" className="text-small text-fg-muted tabular-nums">
              {pad(active)} — {pad(count - 1)}
            </p>
            <p aria-hidden="true" className="ml-auto text-small text-fg-muted">
              {active < count - 1 ? 'Scroll to continue' : ''}
            </p>
          </Container>
        )}
      </div>
    </Section>
  );
}
