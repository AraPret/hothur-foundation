import Image from 'next/image';

import { ImageReveal } from '@/components/motion/ImageReveal';
import { Reveal } from '@/components/motion/Reveal';
import { ArrowLink } from '@/components/ui/arrow-link';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { ROUTES } from '@/content/navigation';
import { isTodo, type Leader } from '@/content/types';
import { blurProps } from '@/lib/image';

function LeaderProfile({ leader, full }: { leader: Leader; full: boolean }) {
  return (
    <article
      aria-labelledby={`leader-${leader.id}`}
      className="group/leader flex h-full flex-col gap-5"
    >
      <ImageReveal className="aspect-[4/5] rounded-panel bg-sunken">
        <Image
          src={leader.photo.src}
          alt={leader.photo.alt}
          width={leader.photo.width}
          height={leader.photo.height}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 92vw"
          quality={90}
          className="transition-transform duration-700 ease-out group-hover/leader:scale-[1.03]"
          style={{ objectPosition: leader.photo.focus ?? '50% 20%' }}
          {...blurProps(leader.photo)}
        />
      </ImageReveal>
      <div className="flex flex-1 flex-col items-start">
        <h3 id={`leader-${leader.id}`} className="text-h3">
          {leader.name}
        </h3>
        <p className="mt-1 text-small text-saffron">{leader.title}</p>
        <p className="mt-3 font-semibold">{leader.subhead}</p>
        {full ? (
          leader.bio.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-small text-fg-muted">
              {paragraph}
            </p>
          ))
        ) : (
          <>
            <p className="mt-1 line-clamp-2 text-small text-fg-muted">{leader.bio[0]}</p>
            <ArrowLink href={`${ROUTES.about}#leadership`} className="mt-2">
              <span>
                Read more<span className="sr-only"> about {leader.name}</span>
              </span>
            </ArrowLink>
          </>
        )}
      </div>
    </article>
  );
}

/** Verbatim quote. Renders nothing while the quote is missing: never publish a placeholder. */
function QuoteBlock({ leader }: { leader: Leader | undefined }) {
  if (!leader?.quote || isTodo(leader.quote)) return null;
  return (
    <Reveal>
      <figure className="mx-auto mt-20 max-w-4xl text-center lg:mt-28">
        <span aria-hidden="true" className="block font-serif text-7xl leading-none text-saffron">
          “
        </span>
        <blockquote className="font-serif text-[clamp(1.6rem,3.6vw,3rem)] leading-tight text-balance italic">
          <p>{leader.quote}</p>
        </blockquote>
        <figcaption className="mt-6 text-small text-fg-muted">
          {leader.name}, {leader.title}
        </figcaption>
      </figure>
    </Reveal>
  );
}

/**
 * Leadership (master plan §6.1, item 9). `full` (the About page) shows each whole bio instead of
 * a two-line teaser with a "Read more" link to it.
 */
export function LeadershipSection({
  leaders,
  full = false,
}: {
  leaders: Leader[];
  full?: boolean;
}) {
  return (
    <Section deferred id="leadership" theme="dark" aria-labelledby="leadership-heading">
      <SectionHeading
        id="leadership-heading"
        eyebrow="Leadership"
        title={['THE HANDS', 'BEHIND', 'THE WORK']}
        highlight="HANDS"
        animate
      />
      <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {leaders.map((leader) => (
          <LeaderProfile key={leader.id} leader={leader} full={full} />
        ))}
      </div>
      <QuoteBlock leader={leaders.find((leader) => leader.quote)} />
    </Section>
  );
}
