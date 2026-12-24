import { Reveal } from '@/components/motion/Reveal';
import { Seam } from '@/components/sections/Seam';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Stat } from '@/content/types';
import { cn } from '@/lib/utils';

import { StatItem } from '../CauseStats';
import { withEmphasis } from '../paragraph';
import { AccentGlow } from '../PetalGlow';
import type { CauseStoryProps } from '../registry';
import {
  ConvictionGrid,
  HighlightOnEnter,
  NetworkDraw,
  OpenPetals,
  TrapSentence,
  WhyPoints,
} from './lazy/trafficking';
import { LineNetwork } from './LineNetwork';
import { traffickingParts } from './trafficking-parts';

/**
 * Trafficking: how a promise of a better life becomes a trap, then the way out. A network of thin
 * chakra-blue lines runs through the page: loose in the hero, tightening into a grid in the middle,
 * opening into free petals at the end. The first paragraph is shown sentence by sentence across
 * three sections, the second across two, each run exactly as written and in order
 * (`traffickingParts()`; every run is marked `data-part-of` with its paragraph's position):
 *
 *   #story     dark      "What it is": the first two sentences as a large opening statement
 *   #trap      dark      the routes and the promise, threads closing into a grid (one short
 *                       sticky part on desktops, a vertical sequence on phones)
 *   #control   sunken    how victims are controlled: plain, still text, nothing else
 *   #why       dark      the six conditions around the sentence that names them
 *   #numbers   dark      10 lakh large, 1000+ and 220 as panels, 80% and 50% as 10 × 10 dots
 *   #way-out   light     the Foundation's answer, the grid opening into petals
 *
 * It starts dark like the hero and ends light, straight into the support section (`story` in
 * registry-data.ts).
 */
export function TraffickingStory({ cause }: CauseStoryProps) {
  const { opening, trap, control, why, wayOut, lead, medium, shares } = traffickingParts(cause);

  return (
    <>
      <Section
        id="story"
        theme="dark"
        aria-labelledby="story-heading"
        className="isolate overflow-clip"
      >
        <NetworkDraw className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-full lg:w-1/2">
          <LineNetwork
            cols={6}
            rows={6}
            seed={23}
            mobile={0.25}
            className="size-full [mask-image:linear-gradient(to_left,black,transparent)] opacity-25"
          />
        </NetworkDraw>
        <div className="grid gap-10 md:gap-14 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <SectionHeading
              id="story-heading"
              eyebrow="The issue"
              title="What it is"
              size="h1"
              animate
            />
          </div>
          {opening && (
            <HighlightOnEnter className="lg:col-span-11">
              <Reveal y={16}>
                <p
                  data-part-of={opening.of}
                  className="font-display text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.3] font-normal tracking-[-0.005em] text-fg"
                >
                  {withEmphasis(opening.text, opening.emphasis)}
                </p>
              </Reveal>
            </HighlightOnEnter>
          )}
        </div>
      </Section>

      {trap && (
        <Section
          id="trap"
          theme="dark"
          padding="none"
          aria-labelledby="trap-heading"
          className="overflow-clip pb-16 md:pb-24 xl:pb-[clamp(8rem,10vw,10rem)]"
        >
          <TrapSentence
            of={trap.of}
            before={trap.before}
            routes={trap.routes}
            destination={trap.destination}
            after={trap.after}
            heading={
              <SectionHeading
                id="trap-heading"
                eyebrow="The promise"
                title="The promise and the trap"
                size="h1"
                animate
              />
            }
          />
        </Section>
      )}

      <Seam from="dark" to="sunken" />

      {control && (
        // The quietest part of the page: plain text, no motion, no art, nothing to point at.
        <Section id="control" theme="sunken" aria-labelledby="control-heading">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading id="control-heading" title="How victims are controlled" size="h2" />
            </div>
            <p
              data-part-of={control.of}
              className="max-w-[60ch] text-body-l leading-[1.85] text-fg/90 md:text-[1.25rem] md:leading-[1.9] lg:col-span-8"
            >
              {control.text}
            </p>
          </div>
        </Section>
      )}

      <Seam from="sunken" to="dark" />

      {why && (
        <Section
          id="why"
          theme="dark"
          aria-labelledby="why-heading"
          className="isolate overflow-clip"
        >
          <SectionHeading
            id="why-heading"
            eyebrow="Root causes"
            title="Why it happens"
            size="h1"
            animate
          />
          <WhyPoints
            of={why.of}
            sentence={why.text}
            points={why.emphasis}
            className="mt-12 md:mt-16"
          />
        </Section>
      )}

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
            <Reveal y={24} className="lg:col-span-7 lg:row-span-2">
              <div className={cn(panel, 'h-full justify-end lg:p-12')}>
                <span aria-hidden="true" className={panelEdge} />
                <StatItem
                  stat={lead}
                  className="justify-end"
                  figureClassName="text-[clamp(4.5rem,13vw,10rem)] leading-[0.85] tracking-[-0.04em]"
                />
              </div>
            </Reveal>
          )}
          {medium.map((stat) => (
            <Reveal key={`${stat.display}-${stat.label}`} y={24} className="lg:col-span-5">
              <div className={cn(panel, 'h-full')}>
                <span aria-hidden="true" className={panelEdge} />
                <StatItem stat={stat} />
              </div>
            </Reveal>
          ))}
          {shares.map((stat) => (
            <Reveal
              key={`${stat.display}-${stat.label}`}
              y={24}
              className={cn(shares.length > 1 ? 'lg:col-span-6' : 'lg:col-span-12')}
            >
              <ShareDots stat={stat} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Seam from="dark" to="light" />

      {wayOut.length > 0 && (
        <Section
          id="way-out"
          theme="light"
          aria-labelledby="way-out-heading"
          className="isolate overflow-clip"
        >
          <AccentGlow className="-z-10 opacity-60" />
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="flex flex-col gap-8 lg:col-span-7">
              <SectionHeading
                id="way-out-heading"
                eyebrow="Hope"
                title="The way out"
                size="h1"
                animate
              />
              <HighlightOnEnter className="flex flex-col gap-6">
                {wayOut.map((part, i) => (
                  <Reveal key={i} y={16}>
                    <p
                      data-part-of={part.of}
                      className="max-w-[60ch] text-[1.1875rem] leading-[1.65] text-fg md:text-[1.375rem]"
                    >
                      {withEmphasis(part.text, part.emphasis)}
                    </p>
                  </Reveal>
                ))}
              </HighlightOnEnter>
            </div>
            <OpenPetals className="mx-auto w-[min(70vw,18rem)] md:w-[min(48vw,22rem)] lg:col-span-5 lg:w-full lg:max-w-[26rem]" />
          </div>
        </Section>
      )}
    </>
  );
}

/**
 * A percentage as a 10 × 10 grid of dots, `value` of them lit, beside the statistic. The grid is
 * decorative; its caption and the statistic are the text equivalent.
 */
function ShareDots({ stat }: { stat: Stat }) {
  return (
    <div className={cn(panel, 'h-full gap-8 sm:flex-row sm:items-start')}>
      <span aria-hidden="true" className={panelEdge} />
      <figure className="flex w-full max-w-[11rem] shrink-0 flex-col gap-3">
        <ConvictionGrid total={100} lit={stat.value} />
        <figcaption className="text-small text-fg-muted">{stat.value} of 100 dots lit</figcaption>
      </figure>
      <StatItem stat={stat} />
    </div>
  );
}

const panel =
  'relative flex flex-col overflow-clip rounded-card border bg-elevated p-6 shadow-card glow-inner md:p-8';
const panelEdge =
  'absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,var(--a1),var(--a2))] opacity-80';
