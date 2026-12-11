import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { Counter } from '@/components/motion/Counter';
import { ImageReveal } from '@/components/motion/ImageReveal';
import { buttonVariants } from '@/components/ui/button-variants';
import type { Cause, CauseAccent } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

/** Tint colours, bottom-left → top-right. */
const ACCENT: Record<CauseAccent, [from: string, to: string]> = {
  saffron: ['#FF9933', '#FF9933'],
  violet: ['#7B6FC0', '#7B6FC0'],
  chakra: ['#3B4FD8', '#6B7CFF'],
  green: ['#138808', '#4ADE80'],
  'saffron-violet': ['#FF9933', '#7B6FC0'],
};

/** Tall photo card for one cause. `data-card-media` is the layer the scroller parallaxes. */
export function CauseCard({ cause, number }: { cause: Cause; number: number }) {
  const [from, to] = ACCENT[cause.accent];
  const { heroStat } = cause;
  const titleId = `cause-${cause.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      data-cursor="View"
      style={{ '--a1': from, '--a2': to } as CSSProperties}
      className="group/card relative isolate flex h-[70svh] min-h-[500px] w-[85vw] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-panel border bg-sunken transition-[border-color,box-shadow] duration-500 hover:border-[var(--a1)] hover:shadow-[0_0_70px_-16px_var(--a1)] sm:w-[60vw] lg:w-[36vw]"
    >
      <ImageReveal trigger="visible" className="absolute inset-0 -z-20">
        <div data-card-media="" className="relative">
          <Image
            src={cause.image.src}
            alt={cause.image.alt}
            {...blurProps(cause.image)}
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 85vw"
            className="scale-[1.12] object-cover object-top transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.17] motion-reduce:transition-none"
          />
        </div>
      </ImageReveal>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#070B1F_8%,rgb(7_11_31/0.85)_45%,rgb(7_11_31/0.1)_85%),linear-gradient(to_top_right,color-mix(in_srgb,var(--a1)_40%,transparent),color-mix(in_srgb,var(--a2)_35%,transparent))]"
      />

      <div className="flex flex-col items-start gap-3 p-6 lg:p-8">
        <span
          aria-hidden="true"
          className="absolute top-6 left-6 font-display text-h3 font-semibold text-brand-ivory lg:top-8 lg:left-8"
        >
          {String(number).padStart(2, '0')}
        </span>
        <h3 id={titleId} className="text-h2 uppercase xl:text-h1">
          {cause.title}
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <Counter
            value={heroStat.value}
            prefix={heroStat.prefix}
            suffix={heroStat.suffix}
            decimals={heroStat.decimals}
            format={heroStat.format}
            trigger="visible"
            className="font-display text-h2 font-semibold text-saffron"
          />
          <span className="text-small text-fg">{heroStat.label}</span>
        </p>
        <p className="line-clamp-4 text-small text-fg-muted lg:line-clamp-3">{cause.blurb}</p>
        <Link
          href={cause.cta.href}
          className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'mt-1 rounded-pill')}
        >
          {cause.cta.label}
          <span className="sr-only"> about {cause.title}</span>
        </Link>
        {heroStat.source && <p className="text-xs text-fg-muted">Source: {heroStat.source}</p>}
      </div>
    </article>
  );
}
