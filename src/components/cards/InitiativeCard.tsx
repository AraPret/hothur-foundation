import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { TiltCard } from '@/components/motion/TiltCard';
import { buttonVariants } from '@/components/ui/button-variants';
import type { Initiative } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

const GLOW: Record<Initiative['slug'], string> = {
  'hothur-empowers': '#FF9933',
  'hothur-nutrimeals': '#4ADE80',
  'hothur-warriors': '#6B7CFF',
};

export function InitiativeCard({ initiative }: { initiative: Initiative }) {
  const titleId = `initiative-${initiative.slug}`;
  return (
    <TiltCard max={6} className="h-full rounded-panel">
      <article
        aria-labelledby={titleId}
        style={{ '--glow': GLOW[initiative.slug] } as CSSProperties}
        className="group/card flex h-full flex-col overflow-hidden rounded-panel border bg-elevated transition-[border-color,box-shadow] duration-500 hover:border-[var(--glow)] hover:shadow-[0_0_70px_-16px_var(--glow)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={initiative.image.src}
            alt={initiative.image.alt}
            {...blurProps(initiative.image)}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 60vw, 85vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="flex flex-1 flex-col items-start gap-4 p-6">
          <h3 id={titleId} className="text-h4 lg:text-[clamp(1.1rem,1.75vw,1.5rem)]">
            {initiative.title}
          </h3>
          {initiative.keyFigure && (
            <p className="font-semibold text-saffron">{initiative.keyFigure}</p>
          )}
          <div className="flex flex-col gap-3 text-small text-fg-muted">
            {initiative.summary.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link
            href={initiative.cta.href}
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'sm' }),
              'mt-auto rounded-pill uppercase',
            )}
          >
            {initiative.cta.label}
            <span className="sr-only"> about {initiative.title}</span>
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}
