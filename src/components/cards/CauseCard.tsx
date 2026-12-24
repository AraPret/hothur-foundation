import Image from 'next/image';
import Link from 'next/link';
import { Counter } from '@/components/motion/Counter';
import { ImageReveal } from '@/components/motion/ImageReveal';
import { buttonVariants } from '@/components/ui/button-variants';
import { accentStyle } from '@/components/causes/accent';
import type { Cause } from '@/content/types';
import { blurProps } from '@/lib/image';
import { cn } from '@/lib/utils';

/**
 * Tall photo card for one cause. `data-card-media` is the layer the scroller parallaxes.
 *
 * The whole card opens the cause page: the CTA link's ::after is stretched over the card, so there
 * is still exactly one link (its label and href unchanged), and swiping the row still scrolls it.
 * Accent colours (src/components/causes/accent.ts) draw the top edge, the number badge, the glow
 * behind the text and the hover ring.
 */
export function CauseCard({ cause, number }: { cause: Cause; number: number }) {
  const { heroStat } = cause;
  const titleId = `cause-${cause.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      data-cursor="View"
      style={accentStyle(cause.accent)}
      className="group/card relative isolate flex h-[70svh] min-h-[500px] w-[85vw] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-panel border bg-sunken transition-[border-color,box-shadow,scale] duration-500 ease-out-expo hover:border-[var(--a1)] hover:shadow-[0_0_70px_-16px_var(--a1)] has-[a:active]:scale-[0.985] has-[a:active]:duration-150 has-[a:focus-visible]:border-[var(--a1)] has-[a:focus-visible]:shadow-[0_0_70px_-16px_var(--a1)] motion-reduce:has-[a:active]:scale-100 sm:w-[60vw] lg:w-[36vw]"
    >
      {/* Accent edge along the top. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-1 bg-[linear-gradient(to_right,var(--a1),var(--a2))]"
      />
      <ImageReveal trigger="visible" className="absolute inset-0 -z-20">
        <div data-card-media="" className="relative">
          <Image
            src={cause.image.src}
            alt={cause.image.alt}
            {...blurProps(cause.image)}
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 85vw"
            quality={90}
            // Just enough zoom to cover the ±3% drift; the photo brightens up on hover.
            className="scale-[1.07] object-cover object-top brightness-[0.92] saturate-[1.08] transition-[scale,filter] duration-700 ease-out-expo group-hover/card:scale-[1.1] group-hover/card:brightness-100 motion-reduce:transition-none"
          />
        </div>
      </ImageReveal>
      {/* Shade only where the text is (the bottom), a light one under the number, and a soft
          accent glow behind the copy. The top half of the photo stays clear. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#070B1F_0%,rgb(7_11_31/0.92)_26%,rgb(7_11_31/0.6)_44%,rgb(7_11_31/0.15)_60%,transparent_70%),linear-gradient(to_bottom,rgb(7_11_31/0.55)_0%,transparent_18%),radial-gradient(120%_55%_at_0%_100%,color-mix(in_srgb,var(--a1)_28%,transparent),transparent_70%)]"
      />

      <div className="flex flex-col items-start gap-3 p-6 lg:p-8">
        <span
          aria-hidden="true"
          className="absolute top-6 left-6 inline-flex size-12 items-center justify-center rounded-pill border border-[var(--a1)] bg-[rgb(7_11_31/0.55)] font-display text-lg font-semibold text-brand-ivory backdrop-blur-sm lg:top-8 lg:left-8"
        >
          {String(number).padStart(2, '0')}
        </span>
        <h3
          id={titleId}
          className="text-h2 uppercase [text-shadow:0_2px_20px_rgb(7_11_31/0.6)] xl:text-h1"
        >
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
        <p className="line-clamp-4 text-small text-brand-ivory/80 lg:line-clamp-3">{cause.blurb}</p>
        <Link
          href={cause.cta.href}
          className={cn(
            buttonVariants({ variant: 'secondary', size: 'sm' }),
            'mt-1 rounded-pill group-hover/card:bg-fg/10 active:scale-none',
            // Stretched over the whole card (`static` lets the ::after reach the article). The
            // focus ring is drawn inside the card, where the scroller cannot clip it. The link
            // itself must never get `scale` (even scale: 1, as the button's :active sets): it would
            // become the ::after's containing block, the overlay would shrink to the button
            // mid-click and the click would miss. The whole card scales instead.
            "static after:absolute after:inset-0 after:z-10 after:rounded-panel after:content-['']",
            'focus-visible:bg-fg/10 focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-chakra focus-visible:after:ring-inset',
          )}
        >
          {cause.cta.label}
          <span className="sr-only"> about {cause.title}</span>
        </Link>
        {heroStat.source && <p className="text-xs text-fg-muted">Source: {heroStat.source}</p>}
      </div>
    </article>
  );
}
