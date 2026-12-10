import Image from 'next/image';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button-variants';
import { withHighlight } from '@/components/ui/heading-lines';
import type { HeroSlide } from '@/content/types';
import { cn } from '@/lib/utils';

/**
 * The first hero slide, fully server-rendered (master plan §4.4): this is what the preloader's
 * circular reveal uncovers. Its image is the LCP element, so it is preloaded with high fetch
 * priority and carries `data-hero-first` for the preloader's progress tracking.
 *
 * Stand-in until the full hero carousel (Prompt 8) replaces it; keep the image attributes when it
 * does.
 */
export function HeroFirstSlide({ slide }: { slide: HeroSlide }) {
  const { image } = slide;
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-svh items-end overflow-hidden bg-brand-navy"
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        data-hero-first=""
        className="-z-10 object-cover"
      />
      {/* Ink-navy scrim so ivory text keeps ≥ 4.5:1 over any photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy via-brand-navy/70 to-brand-navy/20"
      />
      <div className="container-site pb-[12svh]">
        <p className="text-eyebrow">{slide.eyebrow}</p>
        <h1 id="hero-heading" className="mt-4 max-w-[14ch] text-display-xl text-brand-ivory">
          {withHighlight(slide.headline, slide.highlightWord)}
        </h1>
        <p className="mt-6 max-w-[52ch] text-body-l text-brand-ivory/85">{slide.subline}</p>
        <Link
          href={slide.cta.href}
          className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'mt-8')}
        >
          {slide.cta.label}
        </Link>
      </div>
    </section>
  );
}
