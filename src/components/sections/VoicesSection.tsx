import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Testimonial } from '@/content/types';

import { VoicesCarousel } from './VoicesCarousel';

/**
 * Voices (master plan §6.1, item 12). With no testimonials the section does not exist. Never
 * invent one to fill it: add real, consented testimonials to src/content/testimonials.ts.
 */
export function VoicesSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;
  return (
    <Section deferred id="voices" theme="light" aria-labelledby="voices-heading">
      <SectionHeading id="voices-heading" eyebrow="Voices" title="In their words" animate />
      <div className="mt-10">
        <VoicesCarousel testimonials={testimonials} />
      </div>
    </Section>
  );
}
