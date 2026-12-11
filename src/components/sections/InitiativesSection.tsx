import { InitiativeCard } from '@/components/cards/InitiativeCard';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Initiative } from '@/content/types';

/** Our initiatives (master plan §6.1, item 6): three columns on desktop, a swipeable row below. */
export function InitiativesSection({ initiatives }: { initiatives: Initiative[] }) {
  return (
    <Section deferred id="initiatives" theme="dark" aria-labelledby="initiatives-heading">
      <SectionHeading
        id="initiatives-heading"
        eyebrow="Our initiatives"
        title={['HASHTAGS THAT', 'BECAME', 'LIFELINES']}
        highlight="LIFELINES"
        animate
      />
      <Reveal
        stagger={0.1}
        className="-mx-4 mt-12 flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain px-4 py-2 md:-mx-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-0"
      >
        {initiatives.map((initiative) => (
          <div
            key={initiative.slug}
            className="w-[85vw] shrink-0 snap-center sm:w-[60vw] lg:w-auto"
          >
            <InitiativeCard initiative={initiative} />
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
