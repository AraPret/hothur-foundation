import { ProgrammeCard } from '@/components/cards/ProgrammeCard';
import { ArrowLink } from '@/components/ui/arrow-link';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { ROUTES } from '@/content/navigation';
import { isTodo, type Programme } from '@/content/types';

import { ProgrammesRail } from './ProgrammesRail';

interface LatestProgrammesProps {
  programmes: Programme[];
  founded: number;
}

/** Latest programmes (master plan §6.1, item 8). */
export function LatestProgrammes({ programmes, founded }: LatestProgrammesProps) {
  // Unfinished entries are a reminder for us, never something to publish.
  const shown =
    process.env.NODE_ENV === 'development'
      ? programmes
      : programmes.filter((programme) => !isTodo(programme.title));
  const latest = shown[0];
  if (!latest) return null;

  return (
    <Section deferred id="programmes" theme="light" aria-labelledby="programmes-heading">
      <SectionHeading
        id="programmes-heading"
        eyebrow="Latest programmes"
        title={['WORK THAT', 'NEVER STOPS']}
        highlight="NEVER"
        animate
        description={`${latest.number}+ programmes documented since ${founded}`}
        action={<ArrowLink href={ROUTES.programmes}>View all programmes</ArrowLink>}
      />
      <div className="mt-10">
        <ProgrammesRail label="Latest programmes">
          {shown.map((programme) => (
            <ProgrammeCard key={programme.number} programme={programme} />
          ))}
        </ProgrammesRail>
      </div>
    </Section>
  );
}
