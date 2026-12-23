import type { ReactNode } from 'react';

import { LOGO_LAYERS } from '@/components/brand/logo-art';
import { Marquee } from '@/components/motion/Marquee';
import { ArrowLink } from '@/components/ui/arrow-link';
import { Container } from '@/components/ui/container';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { ROUTES } from '@/content/navigation';
import type { Award, PressItem } from '@/content/types';

function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-pill border border-fg/25 px-4 py-1.5 text-small font-semibold">
      {children}
    </li>
  );
}

/** Recognition (master plan §6.1, item 11): two marquees, sliding opposite ways. */
export function RecognitionSection({ awards, press }: { awards: Award[]; press: PressItem[] }) {
  return (
    <Section
      deferred
      id="recognition"
      theme="sunken"
      contained={false}
      aria-labelledby="recognition-heading"
      className="overflow-hidden"
    >
      <Container>
        <SectionHeading
          id="recognition-heading"
          eyebrow="Recognition"
          title={['RECOGNISED', 'WORLDWIDE']}
          highlight="WORLDWIDE"
          animate
          description={
            <ul className="flex flex-wrap gap-2 text-fg">
              <Chip>{awards.length} awards</Chip>
              <Chip>{press.length} press features</Chip>
            </ul>
          }
        />
      </Container>

      <div className="mt-12 flex flex-col gap-8">
        <Marquee label="Awards" duration={90} gap="2rem" wrapWhenStill>
          {/* Keyed by index: some awards were won twice, so titles repeat. */}
          {awards.map((award, i) => (
            <p
              key={i}
              className="flex items-center gap-8 font-display text-h3 font-semibold md:text-h2"
            >
              {award.title}
              <ChakraGlyph />
            </p>
          ))}
        </Marquee>
        <Marquee label="Press" direction="right" duration={80} gap="2rem" wrapWhenStill>
          {press.map((item) => (
            <p
              key={item.headline}
              lang={item.lang}
              className="flex items-center gap-8 text-body-l text-fg-muted"
            >
              {item.headline}
              <span aria-hidden="true" className="size-1.5 rounded-pill bg-saffron" />
            </p>
          ))}
        </Marquee>
      </div>

      {/* Drawn once; every separator reuses it. */}
      <svg aria-hidden="true" className="absolute size-0">
        <symbol id="chakra-glyph" viewBox="0 0 200 200">
          <image href={LOGO_LAYERS.flowerMark} width={200} height={200} />
        </symbol>
      </svg>

      <Container className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
        <ArrowLink href={ROUTES.awards}>All awards</ArrowLink>
        <ArrowLink href={ROUTES.press}>All press</ArrowLink>
      </Container>
    </Section>
  );
}

function ChakraGlyph() {
  return (
    <svg aria-hidden="true" width="22" height="22" className="shrink-0">
      <use href="#chakra-glyph" />
    </svg>
  );
}
