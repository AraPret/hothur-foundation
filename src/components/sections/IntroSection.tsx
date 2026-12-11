import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { Parallax } from '@/components/motion/Parallax';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { about } from '@/content/about';

import { CTATriad } from './CTATriad';

// PENDING CLIENT APPROVAL: these three words are proposed copy, not from the existing site.
const STEPS = ['Listen', 'Empower', 'Rebuild'];

/** Who we are (master plan §6.1, item 4). */
export function IntroSection() {
  return (
    <Section deferred theme="light" aria-labelledby="intro-heading" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[10%] -left-[12%] w-[min(90vw,720px)] opacity-[0.08]"
      >
        <Parallax speed={12}>
          <ChakraFlower
            variant="outline"
            size="100%"
            decorative
            className="animate-[spin_60s_linear_infinite] motion-reduce:animate-none"
          />
        </Parallax>
      </div>

      <div className="relative grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <SectionHeading
          id="intro-heading"
          eyebrow="Who we are"
          title={['A TRADITION', 'OF GIVING']}
          highlight="GIVING"
          animate
          split="lines"
        />
        <Reveal stagger={0.1} className="flex flex-col items-start gap-6">
          <p className="text-body-l">{about.tradition}</p>
          <p className="text-body text-fg-muted">{about.mission}</p>
          <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-h4 font-semibold">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden="true" className="size-1.5 rounded-pill bg-saffron" />}
                {step}
              </li>
            ))}
          </ol>
          <CTATriad className="mt-2" />
        </Reveal>
      </div>
    </Section>
  );
}
