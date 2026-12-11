import { ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';

import { LightSweep } from '@/components/motion/LightSweep';
import { Parallax } from '@/components/motion/Parallax';
import { Reveal } from '@/components/motion/Reveal';
import { buttonVariants } from '@/components/ui/button-variants';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import type { AraLumiere } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

/** Ara Lumière (master plan §6.1, item 10): a full-bleed editorial split. */
export function AraLumiereFeature({ araLumiere }: { araLumiere: AraLumiere }) {
  const { image } = araLumiere;
  return (
    <Section
      deferred
      id="ara-lumiere"
      theme="dark"
      padding="none"
      contained={false}
      aria-labelledby="ara-heading"
      className="grid overflow-hidden lg:grid-cols-2"
    >
      <div className="relative min-h-[55svh] overflow-hidden lg:min-h-svh">
        <Parallax speed={6} className="absolute inset-x-0 -inset-y-[8%] [&>div]:size-full">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            {...blurProps(image)}
          />
        </Parallax>
      </div>

      <div className="flex items-center px-4 py-20 md:px-8 lg:px-16 xl:px-24">
        <Reveal stagger={0.1} className="flex max-w-xl flex-col items-start gap-5">
          <p className="text-eyebrow">An initiative by Hothur Foundation</p>
          <h2
            id="ara-heading"
            className="text-[clamp(2.25rem,4.6vw,4.25rem)] leading-none tracking-[0.08em] uppercase"
          >
            <LightSweep>{araLumiere.name}</LightSweep>
          </h2>
          <p className="text-body-l">{araLumiere.intro}</p>
          {araLumiere.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-fg-muted">
              {paragraph}
            </p>
          ))}
          <p className="border-l-2 border-saffron pl-4 text-small">
            Honoured at Milan Fashion Week, and part of the Scouting for India initiative by Vogue
            Italia × FAD.
          </p>
          <a
            href={araLumiere.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${araLumiere.name} (opens in a new tab)`}
            className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'mt-3 rounded-pill')}
          >
            Visit {araLumiere.name} <Icon icon={ArrowUpRightIcon} />
          </a>
        </Reveal>
      </div>
    </Section>
  );
}
