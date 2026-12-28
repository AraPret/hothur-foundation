import { Reveal } from '@/components/motion/Reveal';
import { Seam } from '@/components/sections/Seam';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Cause, Stat } from '@/content/types';
import { cn } from '@/lib/utils';

import { StatItem } from '../CauseStats';
import { withEmphasis, withLinks, type PhraseLink } from '../paragraph';
import { AccentGlow } from '../PetalGlow';
import type { CauseStoryProps } from '../registry';
import {
  FillRing,
  FormsOfAbuse,
  HighlightOnEnter,
  OneInThree,
  OpeningLines,
  ShelterOutline,
} from './lazy/domestic-violence';

/** Where an initiative's hashtag links while it has no page of its own: the homepage section. */
const INITIATIVES_HREF = '/#initiatives';

interface Paragraph {
  text: string;
  /** Its section's `emphasis` phrases. */
  emphasis: readonly string[];
}

/** "3rd", "1st": a figure that is a position, not an amount (shown, never counted up). */
const isOrdinal = (stat: Stat) => /^(st|nd|rd|th)$/.test(stat.suffix ?? '');

/**
 * Splits the cause into the page's parts by structure, never by wording:
 *   first paragraph     the forms of abuse; its section's `emphasis` are the large words
 *   numbers             the first later paragraph that contains a statistic's figure (other than
 *                       the hero's), with every statistic
 *   hidden              the paragraphs between those two
 *   root                the paragraphs after the numbers, before the last one
 *   safe                the last paragraph (sheltering); its `emphasis` are the shelter's markers
 * Whatever does not match still appears: with no numbers paragraph, every middle paragraph is
 * "hidden" and the statistics stand alone.
 */
export function domesticViolenceParts(cause: Cause) {
  const paragraphs: Paragraph[] = cause.body.flatMap((section) =>
    section.paragraphs.map((text) => ({ text, emphasis: section.emphasis ?? [] })),
  );
  const [forms, ...rest] = paragraphs;
  const safe = rest.length > 1 ? rest.at(-1) : undefined;
  const middle = safe ? rest.slice(0, -1) : rest;

  const figures = cause.stats
    .filter((s) => s.display !== cause.heroStat.display)
    .map((s) => s.display);
  const at = middle.findIndex((p) => figures.some((figure) => p.text.includes(figure)));

  return {
    forms,
    hidden: at === -1 ? middle : middle.slice(0, at),
    numbers: at === -1 ? undefined : middle[at],
    root: at === -1 ? [] : middle.slice(at + 1),
    safe,
    stats: cause.stats,
  };
}

/**
 * Domestic Violence. Dark and enclosed at first, lighter and more open as it goes:
 *   #story       sunken    "Not just physical abuse": the first paragraph beside its words, set large
 *   #hidden      sunken    why it stays hidden, each paragraph between lines that open outward
 *   #numbers     dark      the paragraph with the figures, and every statistic
 *   #root        elevated  changing it at the root: two connected panels
 *   #safe-place  light     the shelter, drawn, with the paragraph and #HothurEmpowers
 * It starts dark and ends light (see `story` in registry-data.ts), straight into the support
 * section. A "Leave this page" link stays on screen throughout (QuickExit, from CausePage).
 */
export function DomesticViolenceStory({ cause, initiatives }: CauseStoryProps) {
  const { forms, hidden, numbers, root, safe, stats } = domesticViolenceParts(cause);
  // An initiative named in the text links to the homepage's initiatives until it has its own page.
  const links: PhraseLink[] = initiatives.map((i) => ({ phrase: i.title, href: INITIATIVES_HREF }));

  return (
    <>
      <Section
        id="story"
        theme="sunken"
        aria-labelledby="story-heading"
        className="isolate overflow-clip"
      >
        {forms && (
          <FormsOfAbuse
            paragraph={forms.text}
            words={forms.emphasis}
            heading={
              <SectionHeading
                id="story-heading"
                eyebrow="The issue"
                title="Not just physical abuse"
                size="h1"
                animate
              />
            }
          />
        )}
      </Section>

      <Section
        id="hidden"
        theme="sunken"
        padding="none"
        aria-labelledby="hidden-heading"
        className="isolate overflow-clip pb-16 md:pb-24 xl:pb-[clamp(8rem,10vw,10rem)]"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id="hidden-heading"
              eyebrow="Unseen"
              title="Why it stays hidden"
              size="h1"
              animate
            />
          </div>
          {/* Paragraphs share one rule between them rather than two rules with a gap. */}
          <div className="flex flex-col lg:col-span-8 [&>*+*>[data-line=top]]:hidden">
            {hidden.map((paragraph, i) => (
              <OpeningLines key={i}>
                <Reveal y={12} start="top 85%">
                  <p className="max-w-[62ch] text-cause-body text-fg/90">
                    {withEmphasis(paragraph.text, paragraph.emphasis)}
                  </p>
                </Reveal>
              </OpeningLines>
            ))}
          </div>
        </div>
      </Section>

      <Seam from="sunken" to="dark" />

      <Section id="numbers" theme="dark" aria-labelledby="numbers-heading">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              id="numbers-heading"
              eyebrow="The numbers"
              title="What the figures show"
              size="h1"
              animate
            />
          </div>
          {numbers && (
            <Reveal y={16} className="lg:col-span-7">
              <p className="max-w-[62ch] text-cause-body text-fg/90">
                {withEmphasis(numbers.text, numbers.emphasis)}
              </p>
            </Reveal>
          )}
        </div>
        <Reveal
          as="ul"
          stagger
          y={24}
          className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 lg:gap-6"
        >
          {stats.map((stat) => (
            <li key={`${stat.display}-${stat.label}`} className={panel}>
              <span aria-hidden="true" className={panelEdge} />
              <StatPanel stat={stat} hero={stat.display === cause.heroStat.display} />
            </li>
          ))}
        </Reveal>
      </Section>

      <Seam from="dark" to="elevated" />

      {root.length > 0 && (
        <Section id="root" theme="dark" aria-labelledby="root-heading" className="bg-elevated">
          <SectionHeading
            id="root-heading"
            eyebrow="Our approach"
            title="Changing it at the root"
            size="h1"
            animate
          />
          <HighlightOnEnter className="relative mt-12 md:mt-16">
            {/* The thread that joins the panels: down the side on phones, across on wider screens. */}
            <span
              aria-hidden="true"
              className="absolute top-8 bottom-8 left-8 w-px bg-[linear-gradient(var(--a1),transparent)] md:inset-x-[25%] md:top-1/2 md:bottom-auto md:h-px md:w-auto md:bg-[var(--a1)] md:opacity-60"
            />
            <Reveal
              as="ol"
              stagger={0.2}
              y={16}
              className="relative grid gap-10 md:grid-cols-2 md:gap-8"
            >
              {root.map((paragraph, i) => (
                <li
                  key={i}
                  className="relative flex flex-col gap-5 rounded-panel border bg-bg p-7 shadow-card md:p-10"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 items-center justify-center rounded-pill border border-[var(--a1)] bg-bg font-display text-small font-semibold text-fg"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-cause-body text-fg/90">
                    {withEmphasis(paragraph.text, paragraph.emphasis)}
                  </p>
                </li>
              ))}
            </Reveal>
          </HighlightOnEnter>
        </Section>
      )}

      <Seam from="elevated" to="light" />

      {safe && (
        <Section
          id="safe-place"
          theme="light"
          aria-labelledby="safe-place-heading"
          className="isolate overflow-clip"
        >
          <AccentGlow className="-z-10 opacity-70" />
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="flex flex-col gap-8 lg:col-span-7">
              <SectionHeading
                id="safe-place-heading"
                eyebrow="Hope"
                title="A safe place"
                size="h1"
                animate
              />
              <HighlightOnEnter>
                <Reveal y={16}>
                  <p className="max-w-[60ch] text-[1.1875rem] leading-[1.65] text-fg md:text-[1.375rem]">
                    {withLinks(safe.text, links, safe.emphasis, hashtagLink)}
                  </p>
                </Reveal>
              </HighlightOnEnter>
            </div>
            <ShelterOutline
              markers={safe.emphasis}
              className="mx-auto w-full max-w-[26rem] lg:col-span-5"
            />
          </div>
        </Section>
      )}
    </>
  );
}

/**
 * One statistic, with the figure that fits it: the hero's figure counts up, a position ("every
 * third") is that many petals with the last one lit, and any other percentage fills a ring. The
 * label and full description are always there as text.
 */
function StatPanel({ stat, hero }: { stat: Stat; hero: boolean }) {
  if (!hero && isOrdinal(stat)) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <OneInThree
          stat={stat}
          lit="last"
          caption={false}
          className="[&_[data-petal-glow]]:inset-[-25%] [&_[data-petal-shape]]:w-10 sm:[&_[data-petal-shape]]:w-12 [&>div]:justify-start"
        />
        <StatItem stat={stat} animate={false} />
      </div>
    );
  }
  if (!hero && stat.suffix === '%' && stat.value <= 100) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <FillRing percent={stat.value} className="w-24 sm:w-28" />
        <StatItem stat={stat} />
      </div>
    );
  }
  return <StatItem stat={stat} />;
}

const panel =
  'relative flex flex-col overflow-clip rounded-card border bg-elevated p-6 shadow-card glow-inner md:p-8';
const panelEdge =
  'absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,var(--a1),var(--a2))] opacity-80';
const hashtagLink = cn(
  'rounded-sm font-semibold text-fg underline decoration-[var(--a1)] decoration-2 underline-offset-[0.25em]',
  'hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra',
);
