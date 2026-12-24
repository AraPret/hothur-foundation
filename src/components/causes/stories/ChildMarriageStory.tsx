import { Fragment } from 'react';

import { Reveal } from '@/components/motion/Reveal';
import { Seam } from '@/components/sections/Seam';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Stat } from '@/content/types';
import { cn } from '@/lib/utils';

import { StatItem } from '../CauseStats';
import { Emphasis, withEmphasis } from '../paragraph';
import { AccentGlow } from '../PetalGlow';
import type { CauseStoryProps } from '../registry';
import {
  AgeLine,
  ChildhoodPetals,
  ConvictionGrid,
  FractionCircle,
  HighlightOnEnter,
  PatternBreak,
} from './lazy/child-marriage';
import { childMarriageParts, fractionOf } from './child-marriage-parts';
import { cutAtPhrases } from './trafficking-parts';

/**
 * Child Marriage: childhood as something worth protecting, a flower that must be allowed to open
 * in its own time. Tender and hopeful; never bridal, romantic or cute. The age line is the page's
 * one real interaction; everything else is quiet. Paragraph 2 is shown across two sections and
 * paragraph 3 in two parts, each run exactly as written and in order (`childMarriageParts()`,
 * every run marked `data-part-of` with its paragraph's position):
 *
 *   #story     light   "A violation of children’s rights": paragraph 1 as a large statement
 *   #age-line  dark    the legal minimum ages, and the age line that opens the flower
 *   #loses     light   the rest of paragraph 2 beside the four petals, which dim as it is read
 *   #numbers   dark    15 lakh counts; 1/3 as a divided circle; 16% as a 10 × 10 dot grid
 *   #pattern   light   paragraph 3: a repeating pattern breaks into a flower; the petals restored
 *
 * It starts light and ends light, straight into the support section (`story` in registry-data.ts).
 */
export function ChildMarriageStory({ cause }: CauseStoryProps) {
  const { statement, law, loses, petals, pattern, work, lead, others, fractions, shares } =
    childMarriageParts(cause);

  return (
    <>
      <Section
        id="story"
        theme="light"
        aria-labelledby="story-heading"
        className="isolate overflow-clip"
      >
        <AccentGlow className="-z-10 opacity-40" />
        <div className="grid gap-10 md:gap-14 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <SectionHeading
              id="story-heading"
              eyebrow="The issue"
              title="A violation of children’s rights"
              size="h1"
              animate
            />
          </div>
          {statement && (
            <HighlightOnEnter className="lg:col-span-11">
              <Reveal y={16}>
                <p
                  data-part-of={statement.of}
                  data-statement=""
                  className="font-display text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.3] font-normal tracking-[-0.005em] text-fg"
                >
                  {withEmphasis(statement.text, statement.emphasis)}
                </p>
              </Reveal>
            </HighlightOnEnter>
          )}
        </div>
      </Section>

      <Seam from="light" to="dark" />

      <Section
        id="age-line"
        theme="dark"
        aria-labelledby="age-line-heading"
        className="isolate overflow-clip"
      >
        <AccentGlow className="-z-10 opacity-50" />
        <div className="flex flex-col gap-10 md:gap-14">
          <SectionHeading
            id="age-line-heading"
            eyebrow="The law"
            title="The age line"
            size="h1"
            animate
          />
          {law && (
            <Reveal y={16}>
              <p
                data-part-of={law.of}
                data-age-sentence=""
                className="max-w-[40ch] font-display text-[clamp(1.5rem,2.6vw,2.375rem)] leading-[1.3] text-fg"
              >
                {law.text}
              </p>
            </Reveal>
          )}
          <AgeLine />
        </div>
      </Section>

      {loses && <Seam from="dark" to="light" />}
      {loses && (
        <Section id="loses" theme="light" aria-labelledby="loses-heading" className="overflow-clip">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="flex flex-col gap-8 lg:col-span-7">
              <SectionHeading
                id="loses-heading"
                eyebrow="What is lost"
                title="What a child loses"
                size="h1"
                animate
              />
              <Reveal y={16}>
                <p
                  data-part-of={loses.of}
                  className="max-w-[60ch] text-[1.1875rem] leading-[1.7] text-fg md:text-[1.375rem]"
                >
                  {/* Each petal's word, quietly marked where it first appears. */}
                  {cutAtPhrases(loses.text, loses.emphasis).map((piece, i) =>
                    typeof piece === 'string' ? (
                      <Fragment key={i}>{piece}</Fragment>
                    ) : (
                      <Emphasis key={i}>{piece.phrase}</Emphasis>
                    ),
                  )}
                </p>
              </Reveal>
            </div>
            {petals.length > 0 && (
              <ChildhoodPetals petals={petals} variant="losing" className="lg:col-span-5" />
            )}
          </div>
        </Section>
      )}

      {loses && <Seam from="light" to="dark" />}

      <Section id="numbers" theme="dark" aria-labelledby="numbers-heading">
        <SectionHeading
          id="numbers-heading"
          eyebrow="The numbers"
          title="What the figures show"
          size="h1"
          animate
        />
        <div className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-12 lg:gap-6">
          {lead && (
            <Reveal y={24} className="lg:col-span-12">
              <div className={cn(panel, 'lg:p-12')}>
                <span aria-hidden="true" className={panelEdge} />
                <StatItem
                  stat={lead}
                  figureClassName="text-[clamp(4.5rem,13vw,10rem)] leading-[0.85] tracking-[-0.04em]"
                />
              </div>
            </Reveal>
          )}
          {others.map((stat) => (
            <Reveal key={`${stat.display}-${stat.label}`} y={24} className="lg:col-span-6">
              <div className={cn(panel, 'h-full')}>
                <span aria-hidden="true" className={panelEdge} />
                <StatItem stat={stat} />
              </div>
            </Reveal>
          ))}
          {fractions.map((stat) => (
            <Reveal key={`${stat.display}-${stat.label}`} y={24} className="lg:col-span-6">
              <FractionPanel stat={stat} />
            </Reveal>
          ))}
          {shares.map((stat) => (
            <Reveal key={`${stat.display}-${stat.label}`} y={24} className="lg:col-span-6">
              <SharePanel stat={stat} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Seam from="dark" to="light" />

      <Section
        id="pattern"
        theme="light"
        aria-labelledby="pattern-heading"
        className="isolate overflow-clip"
      >
        <AccentGlow className="-z-10 opacity-50" />
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-10">
          <div className="lg:col-span-7">
            <SectionHeading
              id="pattern-heading"
              eyebrow="Our work"
              title="Breaking the pattern"
              size="h1"
              animate
            />
          </div>
          {pattern && (
            <Reveal y={16} className="lg:col-span-7 lg:row-start-2">
              <p
                data-part-of={pattern.of}
                data-pattern-sentence=""
                className="max-w-[60ch] text-[1.1875rem] leading-[1.7] text-fg md:text-[1.375rem]"
              >
                {pattern.text}
              </p>
            </Reveal>
          )}
          <PatternBreak
            trigger="#pattern [data-work]"
            className="mx-auto w-[min(70vw,18rem)] md:w-[min(48vw,22rem)] lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:w-full lg:max-w-[26rem] lg:self-center"
          />
          {work.length > 0 && (
            <div className="flex flex-col gap-6 lg:col-span-7 lg:row-start-3">
              {work.map((part, i) => (
                <Reveal key={i} y={16}>
                  <p
                    data-part-of={part.of}
                    data-work=""
                    className="max-w-[60ch] text-[1.1875rem] leading-[1.7] font-medium text-fg md:text-[1.375rem]"
                  >
                    {part.text}
                  </p>
                </Reveal>
              ))}
            </div>
          )}
          {petals.length > 0 && (
            <ChildhoodPetals
              petals={petals}
              variant="restored"
              className="mt-6 border-t border-border pt-12 lg:col-span-12 lg:mt-10 lg:pt-16"
            />
          )}
        </div>
      </Section>
    </>
  );
}

/** "1/3" as a circle in three parts, one filled, beside the statistic (shown as written, no count). */
function FractionPanel({ stat }: { stat: Stat }) {
  const fraction = fractionOf(stat)!;
  return (
    <div className={cn(panel, 'h-full gap-8 sm:flex-row sm:items-start')}>
      <span aria-hidden="true" className={panelEdge} />
      <figure className="flex w-full max-w-[9rem] shrink-0 flex-col gap-3">
        <FractionCircle numerator={fraction.numerator} denominator={fraction.denominator} />
        <figcaption className="text-small text-fg-muted">
          {fraction.numerator} of {fraction.denominator} equal parts filled
        </figcaption>
      </figure>
      <StatItem stat={stat} animate={false} />
    </div>
  );
}

/** A percentage as a 10 × 10 grid of dots, `value` of them filled, beside the statistic. */
function SharePanel({ stat }: { stat: Stat }) {
  return (
    <div className={cn(panel, 'h-full gap-8 sm:flex-row sm:items-start')}>
      <span aria-hidden="true" className={panelEdge} />
      <figure className="flex w-full max-w-[11rem] shrink-0 flex-col gap-3">
        <ConvictionGrid total={100} lit={stat.value} />
        <figcaption className="text-small text-fg-muted">
          {stat.value} of 100 dots filled
        </figcaption>
      </figure>
      <StatItem stat={stat} />
    </div>
  );
}

const panel =
  'relative flex flex-col overflow-clip rounded-card border bg-elevated p-6 shadow-card glow-inner md:p-8';
const panelEdge =
  'absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,var(--a1),var(--a2))] opacity-80';
