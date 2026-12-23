import { LogoArt } from '@/components/brand/LogoArt';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';

export interface PageHeroProps {
  eyebrow: string;
  title: string | readonly string[];
  highlight?: string;
  description?: string;
}

/**
 * The opening of an inner page: the page's h1 on navy, under the fixed header, with the logo as a
 * faint watermark.
 */
export function PageHero({ eyebrow, title, highlight, description }: PageHeroProps) {
  return (
    <Section
      theme="dark"
      padding="none"
      aria-labelledby="page-heading"
      className="relative isolate overflow-hidden pt-header"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-[8%] -z-10 w-[min(60vw,560px)] -translate-y-1/2 opacity-[0.1]"
      >
        <LogoArt className="w-full" sizes="560px" />
      </div>
      <div className="py-20 md:py-28 lg:py-32">
        <SectionHeading
          id="page-heading"
          as="h1"
          eyebrow={eyebrow}
          title={title}
          highlight={highlight}
          description={description}
          animate
        />
      </div>
    </Section>
  );
}
