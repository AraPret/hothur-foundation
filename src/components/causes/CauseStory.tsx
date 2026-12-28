import { Reveal } from '@/components/motion/Reveal';
import { Section, type SectionTheme } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { CauseSection } from '@/content/types';
import { cn } from '@/lib/utils';

import { withEmphasis } from './paragraph';

export interface CauseStoryProps {
  /** The sections to show, in order. Every paragraph of each is rendered in full. */
  sections: CauseSection[];
  id?: string;
  eyebrow: string;
  /** The section's h2. Sections with their own `heading` get an h3 under it. */
  title: string;
  theme?: SectionTheme;
  className?: string;
}

/**
 * Long-form cause text: the heading stays beside the text on wide screens, the text keeps a
 * comfortable measure (≈ 66 characters), and each paragraph rises in gently as it is reached.
 * Nothing is truncated or hidden behind "Read more".
 */
export function CauseStory({
  sections,
  id = 'story',
  eyebrow,
  title,
  theme = 'light',
  className,
}: CauseStoryProps) {
  const headingId = `${id}-heading`;

  return (
    <Section id={id} theme={theme} aria-labelledby={headingId} className={className}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-visible-h)+3rem)] lg:transition-[top] lg:duration-400">
            <SectionHeading id={headingId} eyebrow={eyebrow} title={title} size="h1" animate />
          </div>
        </div>

        <div className="flex max-w-[62ch] flex-col gap-14 lg:col-span-8 lg:col-start-5">
          {sections.map((section, s) => (
            <div key={section.heading ?? s} className="flex flex-col gap-6">
              {section.heading && (
                <Reveal y={16}>
                  <h3 className="text-h2 text-fg">{section.heading}</h3>
                </Reveal>
              )}
              {section.paragraphs.map((paragraph, p) => (
                <Reveal key={p} y={16} start="top 90%">
                  <p
                    className={cn(
                      // The opening paragraph leads, a step larger.
                      s === 0 && p === 0
                        ? 'text-[1.25rem] leading-[1.6] text-fg md:text-[1.375rem]'
                        : 'text-cause-body text-fg/85',
                    )}
                  >
                    {withEmphasis(paragraph, section.emphasis)}
                  </p>
                </Reveal>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
