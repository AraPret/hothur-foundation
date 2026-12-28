import Image from 'next/image';

import { TiltCard } from '@/components/motion/TiltCard';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { isTodo, type Partner } from '@/content/types';

/**
 * Our associates (master plan §6.1, item 13). Logo cards that tilt toward the pointer and catch
 * the light; on hover (or focus, when linked) the logo comes into full colour, lifts, and the
 * associate's name slides up. Flat on touch screens and with reduced motion.
 */
export function AssociatesSection({ partners }: { partners: Partner[] }) {
  return (
    <Section
      deferred
      id="associates"
      theme="light"
      aria-labelledby="associates-heading"
      className="overflow-hidden"
    >
      <SectionHeading
        id="associates-heading"
        eyebrow="Together"
        title="OUR ASSOCIATES"
        align="center"
        size="h1"
        animate
        description="The organisations we have stood alongside."
      />
      <Reveal
        stagger={0.08}
        as="ul"
        className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6"
      >
        {partners.map((partner, i) => {
          const name = isTodo(partner.name) ? 'Partner' : partner.name;
          const card = (
            <TiltCard max={10} className="h-full rounded-panel">
              <div className="group/logo relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-panel border border-fg/10 bg-white p-6 shadow-[0_10px_30px_-18px_rgb(7_11_31/0.35)] transition-[box-shadow,border-color,translate] duration-500 ease-out-expo group-focus-visible/link:border-saffron hover:-translate-y-1 hover:border-saffron/60 hover:shadow-[0_30px_60px_-24px_rgb(255_153_51/0.45)] md:h-52">
                {/* Tricolour edge that draws in on hover. */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-grad-tricolour transition-[scale] duration-500 ease-out-expo group-hover/logo:scale-x-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-4 font-display text-xs text-[rgb(7_11_31/0.7)] tabular-nums"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <Image
                  src={partner.logo.src}
                  alt={name}
                  width={partner.logo.width}
                  height={partner.logo.height}
                  sizes="220px"
                  className="h-[68%] w-auto max-w-[88%] object-contain opacity-75 grayscale transition-[filter,opacity,scale,translate] duration-500 ease-out-expo group-hover/logo:-translate-y-3 group-hover/logo:scale-105 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-3 translate-y-3 text-center text-xs leading-snug font-semibold text-fg opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover/logo:translate-y-0 group-hover/logo:opacity-100"
                >
                  {name}
                </span>
              </div>
            </TiltCard>
          );
          return (
            <li key={partner.logo.src}>
              {partner.href ? (
                <a
                  href={partner.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link block rounded-panel focus-visible:outline-none"
                >
                  {card}
                </a>
              ) : (
                card
              )}
            </li>
          );
        })}
      </Reveal>
    </Section>
  );
}
