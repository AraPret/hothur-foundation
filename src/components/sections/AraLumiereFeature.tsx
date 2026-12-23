import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  AwardIcon,
  HeartHandshakeIcon,
  SparklesIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { LightSweep } from '@/components/motion/LightSweep';
import { Parallax } from '@/components/motion/Parallax';
import { Reveal } from '@/components/motion/Reveal';
import { buttonVariants } from '@/components/ui/button-variants';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { ROUTES } from '@/content/navigation';
import type { AraLumiere } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

import { AraFilm } from './AraFilm';

/** Recognition, from the legacy Ara Lumière copy. */
const HONOURS = [
  { icon: AwardIcon, text: 'Honoured at Milan Fashion Week' },
  { icon: SparklesIcon, text: 'Scouting for India · Vogue Italia × FAD' },
] as const;

// PENDING CLIENT APPROVAL: these three labels are proposed copy; the paragraphs are verbatim.
const PILLARS = ['Empowerment', 'Equality', 'Dignity'] as const;
const PILLAR_ACCENT = ['#FF9933', '#7B6FC0', '#138808'] as const;

/**
 * Ara Lumière (master plan §6.1, item 10), the Ara Lumière page: a luminous opening on the marble
 * (wordmark, mission, honours, calls to action), the three things it stands for as cards, and a
 * closing invitation to the Ara Lumière site.
 */
export function AraLumiereFeature({
  araLumiere,
  headingAs = 'h2',
}: {
  araLumiere: AraLumiere;
  /** h1 when the section opens its own page. */
  headingAs?: 'h1' | 'h2';
}) {
  const { image } = araLumiere;
  const Heading = headingAs;
  const visit = (
    <a
      href={araLumiere.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${araLumiere.name} (opens in a new tab)`}
      className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'rounded-pill')}
    >
      Visit {araLumiere.name} <Icon icon={ArrowUpRightIcon} />
    </a>
  );

  return (
    <Section
      id="ara-lumiere"
      theme="light"
      padding="none"
      contained={false}
      aria-labelledby="ara-heading"
      className="relative isolate overflow-hidden"
    >
      {/* Opening: the marble, lit by two soft glows, behind the wordmark. */}
      <div className="relative flex min-h-svh items-center pt-header">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Parallax speed={6} className="absolute inset-x-0 -inset-y-[8%] [&>div]:size-full">
            <Image
              src={image.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
              {...blurProps(image)}
            />
          </Parallax>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(250_247_240/0.35)_0%,rgb(250_247_240/0.8)_70%)]" />
          <div className="absolute top-[12%] -left-[10%] size-[min(60vw,640px)] animate-[ara-glow_12s_ease-in-out_infinite_alternate] rounded-full bg-[#FF9933]/25 blur-3xl motion-reduce:animate-none" />
          <div className="absolute -right-[8%] bottom-[5%] size-[min(55vw,560px)] animate-[ara-glow_14s_ease-in-out_infinite_alternate-reverse] rounded-full bg-[#7B6FC0]/25 blur-3xl motion-reduce:animate-none" />
        </div>

        <Container className="w-full py-20">
          <Reveal
            stagger={0.12}
            className="mx-auto flex max-w-4xl flex-col items-center gap-7 text-center"
          >
            <p className="flex items-center gap-4 text-eyebrow">
              <span aria-hidden="true" className="h-px w-10 bg-saffron" />
              An initiative by Hothur Foundation
              <span aria-hidden="true" className="h-px w-10 bg-saffron" />
            </p>
            <Heading
              id="ara-heading"
              className="font-display text-[clamp(3rem,10vw,9.5rem)] leading-[0.9] font-semibold tracking-[0.06em] uppercase"
            >
              <LightSweep>{araLumiere.name}</LightSweep>
            </Heading>
            <p className="max-w-2xl font-serif text-[clamp(1.25rem,2.2vw,1.85rem)] leading-snug text-balance italic">
              {araLumiere.intro}
            </p>
            <ul className="flex flex-wrap justify-center gap-3">
              {HONOURS.map(({ icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 rounded-pill border border-saffron/50 bg-white/70 px-4 py-2 text-small font-semibold shadow-[0_8px_24px_-14px_rgb(7_11_31/0.4)] backdrop-blur-sm"
                >
                  <Icon icon={icon} size={16} className="text-saffron" />
                  {text}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {visit}
              <Link
                href={ROUTES.donate}
                className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'rounded-pill')}
              >
                <Icon icon={HeartHandshakeIcon} /> Support survivors
              </Link>
            </div>
            <a
              href="#ara-film"
              className="mt-6 flex flex-col items-center gap-2 text-xs text-fg-muted hover:text-saffron"
            >
              Watch the film
              <Icon
                icon={ArrowDownIcon}
                size={16}
                className="animate-bounce motion-reduce:animate-none"
              />
            </a>
          </Reveal>
        </Container>
      </div>

      {/* The film. */}
      <div id="ara-film" className="scroll-mt-[var(--header-h)] bg-elevated pt-20 md:pt-28">
        <Container>
          <SectionHeading
            eyebrow="The film"
            title={['SEE THE', 'STORY']}
            highlight="STORY"
            as="h2"
            size="h1"
            animate
          />
          <Reveal className="mt-10">
            <AraFilm name={araLumiere.name} />
          </Reveal>
        </Container>
      </div>

      {/* What it stands for. */}
      <div id="ara-purpose" className="scroll-mt-[var(--header-h)] bg-elevated py-20 md:py-28">
        <Container>
          <SectionHeading
            eyebrow="Our purpose"
            title={['LIGHT FOR', 'EVERY SURVIVOR']}
            highlight="LIGHT"
            as="h2"
            size="h1"
            animate
          />
          <Reveal stagger={0.12} as="ol" className="mt-12 grid gap-6 md:grid-cols-3">
            {araLumiere.paragraphs.map((paragraph, i) => (
              <li
                key={paragraph}
                style={{ '--accent': PILLAR_ACCENT[i % 3] } as React.CSSProperties}
                className="group/pillar relative flex flex-col gap-4 overflow-hidden rounded-panel border border-fg/10 bg-bg p-8 transition-[translate,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-2 hover:border-[var(--accent)] hover:shadow-[0_30px_60px_-30px_var(--accent)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)] transition-[height] duration-500 group-hover/pillar:h-1.5"
                />
                <span
                  aria-hidden="true"
                  className="font-display text-[4rem] leading-none font-semibold text-transparent transition-colors duration-500 [-webkit-text-stroke:1.5px_var(--accent)] group-hover/pillar:text-[var(--accent)]"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-h3 font-semibold">{PILLARS[i] ?? ''}</h3>
                <p className="text-fg-muted">{paragraph}</p>
              </li>
            ))}
          </Reveal>
        </Container>
      </div>

      {/* Closing invitation. */}
      <div className="bg-elevated pb-20 md:pb-28">
        <Container>
          <div className="relative isolate overflow-hidden rounded-panel bg-brand-navy px-6 py-14 text-center text-brand-ivory md:px-16 md:py-20">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgb(255_153_51/0.35),transparent_55%),radial-gradient(circle_at_90%_100%,rgb(123_111_192/0.4),transparent_55%)]"
            />
            <p className="text-eyebrow">{araLumiere.name}</p>
            <p className="mx-auto mt-4 max-w-3xl font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-tight font-semibold text-balance">
              Honoured at Milan Fashion Week, and part of the Scouting for India initiative by Vogue
              Italia × FAD.
            </p>
            <div className="mt-8 flex justify-center">{visit}</div>
          </div>
        </Container>
      </div>
    </Section>
  );
}
