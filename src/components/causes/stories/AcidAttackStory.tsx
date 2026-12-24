import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Reveal } from '@/components/motion/Reveal';
import { Seam } from '@/components/sections/Seam';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { ROUTES } from '@/content/navigation';
import type { Cause, Stat } from '@/content/types';
import { cn } from '@/lib/utils';

import { StatItem } from '../CauseStats';
import { withEmphasis } from '../paragraph';
import { AccentGlow, PetalRing } from '../PetalGlow';
import type { CauseStoryProps } from '../registry';
import { ConvictionGrid, HighlightOnEnter, JoiningPetals, RecoveryLine } from './lazy/acid-attack';

/**
 * Splits the cause into the page's parts by structure, never by wording:
 *   paragraphs[0]        the crime and its causes (the `emphasis` phrases)
 *   paragraphs[1]        the hidden scale
 *   paragraphs[2…n-2]    the road to recovery
 *   paragraphs[n-1]      skin banking and skin donation (when there are four or more)
 *   total                the statistic with the hero's figure (228)
 *   convictions          the statistic whose description cites that figure (1)
 *   unreported           a statistic whose value appears in the hidden-scale paragraph (1000+)
 *   panels               every statistic left over (₹25/ltr), as plain typographic panels
 * Whatever does not match still appears: nothing in the content can be dropped.
 */
export function acidAttackParts(cause: Cause) {
  const paragraphs = cause.body.flatMap((section) => section.paragraphs);
  const emphasis = cause.body.flatMap((section) => section.emphasis ?? []);
  const [crime, scale] = paragraphs;
  const skin = paragraphs.length >= 4 ? paragraphs.at(-1) : undefined;
  const recovery = paragraphs.slice(2, skin ? -1 : undefined);

  const left: Stat[] = [...cause.stats];
  const take = (match: (stat: Stat) => boolean) => {
    const i = left.findIndex(match);
    return i === -1 ? undefined : left.splice(i, 1)[0];
  };
  const total = take((s) => s.display === cause.heroStat.display);
  const convictions = total
    ? take((s) => s.value < total.value && Boolean(s.description?.includes(total.display)))
    : undefined;
  // Without its pair, the grid would mean nothing: show the figure as a panel instead.
  if (total && !convictions) left.unshift(total);
  const unreported = scale ? take((s) => scale.includes(String(s.value))) : undefined;

  return {
    crime,
    scale,
    recovery,
    skin,
    emphasis,
    grid: total && convictions ? { total, convictions } : undefined,
    unreported,
    panels: left,
  };
}

/** "228 cases. One conviction." from the two statistics (the words are the page's own label). */
const gridHeading = (total: Stat, convictions: Stat) =>
  `${total.display} cases. ${convictions.value === 1 ? 'One conviction' : `${convictions.display} convictions`}.`;

/**
 * Acid Attack. Strength and dignity, not horror: the survivor's portrait opens the page (hero), then
 *   #story         light  the crime, its causes highlighted in the sentence itself
 *   #conviction    dark   228 dots, one lit, beside the two statistics (short sticky on desktop)
 *   #hidden-scale  light  the unreported cases and the price of acid, as plain type
 *   #recovery      dark   the road to recovery, beside a line that draws as it is read
 *   #skin-banking  light  skin banking and donation, with the brand's petals joining into a flower
 *   #ara-lumiere   dark   the Foundation's initiative for survivors
 * Starts on a light section and ends on a dark one, like every story (docs/cause-pages.md).
 */
export function AcidAttackStory({ cause, araLumiere }: CauseStoryProps) {
  const { crime, scale, recovery, skin, emphasis, grid, unreported, panels } =
    acidAttackParts(cause);

  return (
    <>
      <Section id="story" theme="light" aria-labelledby="story-heading">
        <div className="grid gap-12 md:gap-16 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <SectionHeading
              id="story-heading"
              eyebrow="The issue"
              title="Understanding the crime"
              size="h1"
              animate
            />
          </div>
          {crime && (
            <HighlightOnEnter className="lg:col-span-10 lg:col-start-3">
              <Reveal y={16}>
                <p className="text-[clamp(1.375rem,2.3vw,2rem)] leading-[1.55] text-fg">
                  {withEmphasis(crime, emphasis)}
                </p>
              </Reveal>
            </HighlightOnEnter>
          )}
        </div>
      </Section>

      <Seam from="light" to="dark" />

      {grid && (
        <>
          <Section id="conviction" theme="dark" aria-labelledby="conviction-heading">
            {/* Desktop with room to spare: the grid holds still for about half a screen. */}
            <div className="lg:[@media(min-height:46rem)]:min-h-[150svh]">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-10 lg:[@media(min-height:46rem)]:sticky lg:[@media(min-height:46rem)]:top-[calc(var(--header-visible-h)+2.5rem)]">
                <div className="lg:col-span-5 lg:row-start-1">
                  <SectionHeading
                    id="conviction-heading"
                    eyebrow="Justice"
                    title={gridHeading(grid.total, grid.convictions)}
                    size="h1"
                    animate
                  />
                </div>
                <figure className="flex flex-col gap-4 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center">
                  <ConvictionGrid total={grid.total.value} lit={grid.convictions.value} />
                  <figcaption className="flex flex-wrap gap-x-6 gap-y-2 text-small text-fg-muted">
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className="size-2 rounded-full bg-fg/30" />
                      Each dot is one case
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-[var(--a1)] shadow-[0_0_8px_var(--a1)]"
                      />
                      Convicted
                    </span>
                  </figcaption>
                </figure>
                <Reveal
                  stagger
                  y={16}
                  className="grid gap-8 sm:grid-cols-2 lg:col-span-5 lg:row-start-2"
                >
                  <StatItem stat={grid.total} />
                  <StatItem stat={grid.convictions} />
                </Reveal>
              </div>
            </div>
          </Section>
          <Seam from="dark" to="light" />
        </>
      )}
      {!grid && <Seam from="dark" to="light" />}

      <Section id="hidden-scale" theme="light" aria-labelledby="hidden-scale-heading">
        <SectionHeading
          id="hidden-scale-heading"
          eyebrow="Unseen"
          title="The hidden scale"
          size="h1"
          animate
        />
        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:items-start lg:gap-16">
          {scale && (
            <Reveal y={16} className="lg:col-span-7">
              <p className="max-w-[62ch] text-body-l text-fg/90 md:text-[1.25rem] md:leading-[1.65]">
                {withEmphasis(scale, emphasis)}
              </p>
            </Reveal>
          )}
          {unreported && (
            <Reveal y={24} className="lg:col-span-5">
              <div className={cardClass}>
                <span aria-hidden="true" className={cardEdge} />
                <StatItem stat={unreported} />
              </div>
            </Reveal>
          )}
        </div>

        {panels.map((stat) => (
          <Reveal key={`${stat.display}-${stat.label}`} y={24}>
            <div className="mt-16 border-y border-fg/20 py-12 md:mt-24 md:py-16">
              <StatItem
                stat={stat}
                className="gap-5 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-16 lg:[&>*:not(:first-child)]:col-span-5 lg:[&>*:not(:first-child)]:col-start-8"
                figureClassName="text-[clamp(4.5rem,15vw,12rem)] leading-[0.85] tracking-[-0.04em] text-fg lg:col-span-7 lg:row-span-3 lg:row-start-1"
              />
            </div>
          </Reveal>
        ))}
      </Section>

      <Seam from="light" to="dark" />

      <Section id="recovery" theme="dark" aria-labelledby="recovery-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-visible-h)+3rem)]">
              <SectionHeading
                id="recovery-heading"
                eyebrow="Recovery"
                title="The road to recovery"
                size="h1"
                animate
              />
            </div>
          </div>
          <RecoveryLine className="lg:col-span-8">
            {recovery.map((text, i) => (
              <Reveal key={i} y={16} start="top 90%">
                <p
                  className={cn(
                    i === 0
                      ? 'text-[1.25rem] leading-[1.6] text-fg md:text-[1.375rem]'
                      : 'text-body-l text-fg/85',
                  )}
                >
                  {withEmphasis(text, emphasis)}
                </p>
              </Reveal>
            ))}
          </RecoveryLine>
        </div>
      </Section>

      {skin && (
        <>
          <Seam from="dark" to="light" />
          <Section
            id="skin-banking"
            theme="light"
            aria-labelledby="skin-banking-heading"
            className="isolate overflow-clip"
          >
            <AccentGlow className="-z-10 opacity-70" />
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
              <div className="flex flex-col gap-8 lg:col-span-7">
                <SectionHeading
                  id="skin-banking-heading"
                  eyebrow="Hope"
                  title="Skin banking and skin donation"
                  size="h1"
                  animate
                />
                <Reveal y={16}>
                  <p className="max-w-[60ch] text-[1.25rem] leading-[1.6] text-fg md:text-[1.375rem]">
                    {withEmphasis(skin, emphasis)}
                  </p>
                </Reveal>
              </div>
              <JoiningPetals className="mx-auto w-[min(64vw,18rem)] md:w-[min(48vw,22rem)] lg:col-span-5 lg:w-full lg:max-w-[26rem]" />
            </div>
          </Section>
          <Seam from="light" to="dark" />
        </>
      )}
      {!skin && <Seam from="light" to="dark" />}

      <Section
        id="ara-lumiere"
        theme="dark"
        padding="md"
        aria-labelledby="ara-lumiere-heading"
        className="isolate overflow-clip"
      >
        <div
          className={cn(
            'group/ara relative isolate flex flex-col gap-8 overflow-clip rounded-panel border bg-elevated p-8 shadow-card glow-inner md:flex-row md:items-end md:justify-between md:p-12',
            'transition-[border-color,box-shadow,translate] duration-500 ease-out-expo hover:border-[var(--a1)] hover:shadow-[0_0_60px_-24px_var(--a1)] motion-safe:hover:-translate-y-0.5',
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-40 -z-10 w-[min(110vw,560px)] -translate-y-1/2 opacity-50 transition-transform duration-1000 ease-out-expo group-hover/ara:rotate-[15deg] motion-reduce:transition-none"
          >
            <PetalRing className="h-auto w-full" />
          </div>
          <div className="flex max-w-2xl flex-col gap-4">
            <p className="text-eyebrow">Our initiative</p>
            <h2 id="ara-lumiere-heading" className="text-h1 text-fg">
              {araLumiere.name}
            </h2>
            <p className="text-body-l text-fg/85">{araLumiere.intro}</p>
          </div>
          {/* One link, stretched over the card (see "Homepage cards" in docs/cause-pages.md). */}
          <Link
            href={ROUTES.araLumiere}
            className={cn(
              'static inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-pill text-body font-medium text-fg md:self-end',
              'after:absolute after:inset-0 after:rounded-panel after:content-[""]',
              'focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-chakra',
            )}
          >
            Visit {araLumiere.name}
            <Icon
              icon={ArrowRightIcon}
              size={18}
              className="text-accent-fg transition-transform group-hover/ara:translate-x-1"
            />
          </Link>
        </div>
      </Section>
    </>
  );
}

const cardClass =
  'relative flex flex-col overflow-clip rounded-card border bg-elevated p-6 shadow-card glow-inner transition-[box-shadow,translate] duration-500 ease-out-expo hover:shadow-[0_18px_50px_-24px_rgb(7_11_31/0.35)] motion-safe:hover:-translate-y-0.5 md:p-8';
const cardEdge =
  'absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,var(--a1),var(--a2))] opacity-80';
