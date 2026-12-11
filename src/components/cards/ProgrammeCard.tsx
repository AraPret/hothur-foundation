import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/content/navigation';
import { isTodo, type Programme } from '@/content/types';
import { blurProps } from '@/lib/image';

/** Programme card for the homepage rail. Unfinished entries show as a labelled skeleton. */
export function ProgrammeCard({ programme }: { programme: Programme }) {
  const cover = programme.images[0];
  if (isTodo(programme.title)) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-card border border-dashed p-5">
        <div className="aspect-[4/3] rounded-md bg-fg/8" />
        <p className="mt-4 text-small text-fg-muted">
          #{programme.number} is still to be written (development only)
        </p>
      </div>
    );
  }
  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-card border bg-elevated shadow-card transition-transform duration-500 ease-out-expo focus-within:-translate-y-1.5 hover:-translate-y-1.5 motion-reduce:transform-none">
      <div className="relative aspect-[4/3] overflow-hidden bg-sunken">
        {cover && (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 80vw"
            className="object-cover"
            draggable={false}
            {...blurProps(cover)}
          />
        )}
        <span className="absolute top-3 left-3 rounded-pill bg-brand-navy px-3 py-1 text-xs font-semibold text-brand-ivory">
          #{programme.number}
        </span>
      </div>
      <div className="flex flex-1 flex-col items-start gap-2 p-5">
        <p className="text-small text-fg-muted">{programme.dateLabel}</p>
        <h3 className="font-sans text-h4">
          <Link
            href={`${ROUTES.programmes}/${programme.slug}`}
            draggable={false}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-chakra"
          >
            {programme.title}
          </Link>
        </h3>
        {programme.category && (
          <Badge variant="violet" className="mt-auto">
            {programme.category}
          </Badge>
        )}
      </div>
    </article>
  );
}
