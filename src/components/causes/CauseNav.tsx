import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Icon } from '@/components/ui/icon';
import { Section } from '@/components/ui/section';
import type { Cause } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

import { accentStyle, causeNumber } from './accent';
import { AccentGlow, PetalRing } from './PetalGlow';
import { causeHasPhoto, causeHref } from './registry-data';

/**
 * The narrowest photo a tile shows (it fills a tile up to ~580px wide, twice that on sharp screens).
 * A smaller file (Trafficking's is 448px) would be blurred, so its tile gets the petal artwork.
 */
const TILE_MIN_WIDTH = 800;

/** The causes before and after `slug`, looping (the last one's next is the first). */
export function neighbours(causes: Cause[], slug: Cause['slug']) {
  const i = causes.findIndex((c) => c.slug === slug);
  const n = causes.length;
  const at = (j: number) => ({ cause: causes[(j + n) % n]!, number: ((j + n) % n) + 1 });
  return { previous: at(i - 1), next: at(i + 1) };
}

function Tile({
  cause,
  number,
  direction,
}: {
  cause: Cause;
  number: number;
  direction: 'previous' | 'next';
}) {
  const next = direction === 'next';
  return (
    <Link
      href={causeHref(cause)}
      rel={direction === 'next' ? 'next' : 'prev'}
      data-cursor="View"
      style={accentStyle(cause.accent)}
      className={cn(
        'group/tile relative isolate flex min-h-64 flex-col justify-end overflow-clip rounded-panel border bg-sunken p-6 transition-[border-color,box-shadow,scale] duration-500 ease-out-expo md:min-h-80 md:p-8',
        'hover:border-[var(--a1)] hover:shadow-[0_0_60px_-20px_var(--a1)] active:scale-[0.99]',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra',
        next && 'md:items-end md:text-right',
      )}
    >
      {causeHasPhoto(cause) && (cause.image.width ?? TILE_MIN_WIDTH) >= TILE_MIN_WIDTH ? (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Image
            src={cause.image.src}
            alt=""
            {...blurProps(cause.image)}
            fill
            // The tile is cropped to cover a wider, shorter box than the photo on phones and tablets.
            sizes="(min-width: 1024px) 50vw, (min-width: 768px) 75vw, 130vw"
            style={cause.image.focus ? { objectPosition: cause.image.focus } : undefined}
            className="object-cover object-top brightness-[0.75] grayscale-[0.25] transition-[scale,filter] duration-700 ease-out-expo group-hover/tile:scale-[1.04] group-hover/tile:brightness-90 motion-reduce:transition-none"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#070B1F_0%,rgb(7_11_31/0.85)_35%,rgb(7_11_31/0.2)_100%)]" />
        </div>
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <AccentGlow />
          <PetalRing className="absolute top-1/2 left-1/2 h-auto w-[min(120%,520px)] -translate-x-1/2 -translate-y-1/2 opacity-50 transition-transform duration-1000 ease-out-expo group-hover/tile:rotate-[15deg] motion-reduce:transition-none" />
        </div>
      )}

      <span className="flex items-center gap-2 text-small text-fg-muted">
        {!next && <Icon icon={ArrowLeftIcon} size={16} />}
        {next ? 'Next cause' : 'Previous cause'}
        {next && <Icon icon={ArrowRightIcon} size={16} />}
      </span>
      <span className="mt-3 flex items-baseline gap-3">
        <span aria-hidden="true" className="font-display text-body-l text-fg-muted tabular-nums">
          {causeNumber(number)}
        </span>
        <span className="font-display text-h2 text-fg uppercase">{cause.title}</span>
      </span>
    </Link>
  );
}

/** Previous and next cause, each with its title and image, looping from the last to the first. */
export function CauseNav({ causes, slug }: { causes: Cause[]; slug: Cause['slug'] }) {
  if (causes.length < 2) return null;
  const { previous, next } = neighbours(causes, slug);
  return (
    <Section id="more-causes" theme="dark" padding="md" aria-labelledby="more-causes-heading">
      <h2 id="more-causes-heading" className="text-eyebrow">
        More causes
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:gap-6">
        <Tile {...previous} direction="previous" />
        <Tile {...next} direction="next" />
      </div>
    </Section>
  );
}
