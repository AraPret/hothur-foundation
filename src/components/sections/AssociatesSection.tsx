import Image from 'next/image';

import { Section } from '@/components/ui/section';
import { isTodo, type Partner } from '@/content/types';

/** Our associates (master plan §6.1, item 13). */
export function AssociatesSection({ partners }: { partners: Partner[] }) {
  return (
    <Section
      deferred
      id="associates"
      theme="light"
      padding="md"
      aria-labelledby="associates-heading"
    >
      <h2 id="associates-heading" className="text-center font-sans text-eyebrow">
        Our associates
      </h2>
      <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-card border bg-border md:grid-cols-3">
        {partners.map((partner) => (
          <li
            key={partner.logo.src}
            className="group/logo flex h-36 items-center justify-center bg-white p-6 md:h-44"
          >
            <Image
              src={partner.logo.src}
              alt={isTodo(partner.name) ? 'Partner logo' : partner.name}
              width={partner.logo.width}
              height={partner.logo.height}
              sizes="200px"
              className="max-h-full w-auto max-w-full object-contain opacity-70 grayscale transition-[filter,opacity] duration-500 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
