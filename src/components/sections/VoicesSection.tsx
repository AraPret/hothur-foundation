import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Testimonial } from '@/content/types';

import { VoicesCarousel } from './VoicesCarousel';

/**
 * Voices (master plan §6.1, item 12). With no testimonials the section does not exist; in
 * development a labelled box marks its place. Never invent one to fill it.
 */
export function VoicesSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) {
    if (process.env.NODE_ENV !== 'development') return null;
    return (
      <Section theme="light" padding="sm" aria-label="Voices placeholder (development only)">
        <p className="rounded-card border border-dashed border-fg/40 p-6 text-center text-fg-muted">
          Development only: the Voices section appears here once real, consented testimonials are
          added to src/content/testimonials.ts.
        </p>
      </Section>
    );
  }
  return (
    <Section deferred id="voices" theme="light" aria-labelledby="voices-heading">
      <SectionHeading id="voices-heading" eyebrow="Voices" title="In their words" animate />
      <div className="mt-10">
        <VoicesCarousel testimonials={testimonials} />
      </div>
    </Section>
  );
}
