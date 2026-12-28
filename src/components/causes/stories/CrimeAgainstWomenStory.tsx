import { Reveal } from '@/components/motion/Reveal';
import { Seam } from '@/components/sections/Seam';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';

import { CauseStats } from '../CauseStats';
import { withEmphasis } from '../paragraph';
import { PetalRing } from '../PetalGlow';
import type { CauseStoryProps } from '../registry';
import { OneInThree, TopicExplorer } from './lazy/crime-against-women';
import { topicId, type Topic } from './topics';

/**
 * Crimes Against Women. Built from the content's structure, never its wording:
 *   body[0]            the introduction; its last paragraph closes the page as a statement
 *   body[1…] (headed)  the topics (Dowry, Sexual Harassment, Rape) in the topic explorer
 *   heroStat           the "1 in 3" figure, beside the paragraph that cites it
 *   stats              every statistic
 *
 * Starts on a light section and ends on a dark one, like every story (docs/cause-pages.md).
 */
export function CrimeAgainstWomenStory({ cause }: CauseStoryProps) {
  const [intro, ...rest] = cause.body;
  const paragraphs = intro?.paragraphs ?? [];
  // The closing statement is the introduction's last paragraph, shown once, at the end.
  const statement = paragraphs.length > 1 ? paragraphs.at(-1) : undefined;
  const opening = statement ? paragraphs.slice(0, -1) : paragraphs;
  // The figure sits beside the paragraph that cites the statistic (found by its figure, e.g. "1 in 3").
  const figureAt = opening.findIndex((p) => p.includes(cause.heroStat.display));
  const topics: Topic[] = rest
    .filter((section): section is Topic => Boolean(section.heading))
    .map((section) => ({ ...section, id: topicId(section.heading) }));
  // Headed sections are topics; any unheaded one after the introduction still gets shown.
  const loose = rest.filter((section) => !section.heading).flatMap((s) => s.paragraphs);
  const before = figureAt === -1 ? opening : opening.slice(0, figureAt + 1);
  const after = [...(figureAt === -1 ? [] : opening.slice(figureAt + 1)), ...loose];

  const paragraph = (text: string, i: number) => (
    <Reveal key={i} y={16} start="top 90%">
      <p
        className={
          i === 0
            ? 'text-[1.25rem] leading-[1.6] text-fg md:text-[1.375rem]'
            : 'text-cause-body text-fg/85'
        }
      >
        {withEmphasis(text, intro?.emphasis)}
      </p>
    </Reveal>
  );

  return (
    <>
      {/* Introduction */}
      <Section id="story" theme="light" aria-labelledby="story-heading">
        <SectionHeading
          id="story-heading"
          eyebrow="The issue"
          title="Why this matters"
          size="h1"
          animate
        />
        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-6">
          <div className="flex max-w-[62ch] flex-col gap-6 lg:col-span-7">
            {before.map(paragraph)}
          </div>
          {figureAt !== -1 && (
            <div className="lg:col-span-5 lg:row-span-2">
              <div className="lg:sticky lg:top-[calc(var(--header-visible-h)+3rem)]">
                <OneInThree stat={cause.heroStat} />
              </div>
            </div>
          )}
          {after.length > 0 && (
            <div className="flex max-w-[62ch] flex-col gap-6 lg:col-span-7">
              {after.map((text, i) => paragraph(text, before.length + i))}
            </div>
          )}
        </div>
      </Section>

      {topics.length > 0 && (
        <>
          <Seam from="light" to="dark" />
          <Section id="topics" theme="dark" aria-labelledby="topics-heading">
            <SectionHeading
              id="topics-heading"
              eyebrow="Explore"
              title="Understanding the issues"
              size="h1"
              animate
            />
            <div className="mt-12 md:mt-16">
              <TopicExplorer topics={topics} label="Topics" />
            </div>
          </Section>
          <Seam from="dark" to="light" />
        </>
      )}

      <CauseStats
        stats={cause.stats}
        theme="light"
        eyebrow="The numbers"
        title="What the figures show"
      />

      <Seam from="light" to="dark" />
      {statement && (
        <Section
          id="our-work"
          theme="dark"
          aria-labelledby="our-work-heading"
          className="isolate overflow-clip"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 w-[min(140vw,900px)] -translate-x-1/2 -translate-y-1/2 opacity-40"
          >
            <PetalRing className="h-auto w-full" />
          </div>
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center">
            <h2 id="our-work-heading" className="text-eyebrow">
              Our work
            </h2>
            <Reveal y={24}>
              <p
                data-statement=""
                className="font-serif text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.25] text-balance text-fg italic"
              >
                {statement}
              </p>
            </Reveal>
            <span
              aria-hidden="true"
              className="h-px w-24 bg-[linear-gradient(to_right,var(--a1),var(--a2))]"
            />
          </div>
        </Section>
      )}
    </>
  );
}
