'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

import { wixFit } from '@/content/media';
import type { HeroSlide } from '@/content/types';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export interface HeroThumbRailProps {
  slides: HeroSlide[];
  index: number;
  onSelect: (index: number) => void;
  className?: string;
}

/**
 * Slide thumbnails. One tab stop; the carousel's arrow keys move between them.
 */
export function HeroThumbRail({ slides, index, onSelect, className }: HeroThumbRailProps) {
  const rail = useRef<HTMLDivElement>(null);

  // Keep the active thumbnail centred. Not scrollIntoView: that could scroll the page too.
  useEffect(() => {
    const el = rail.current;
    const thumb = el?.children[index] as HTMLElement | undefined;
    if (!el || !thumb) return;
    // Arrow keys change the slide: if focus is in here, take it along.
    if (el.contains(document.activeElement)) thumb.focus({ preventScroll: true });
    el.scrollTo({
      left: thumb.offsetLeft - (el.clientWidth - thumb.clientWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [index]);

  return (
    <div
      ref={rail}
      role="group"
      aria-label="Choose a slide"
      className={cn(
        'relative flex [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain p-1 lg:gap-3',
        className,
      )}
    >
      {slides.map((slide, i) => (
        <button
          key={slide.id}
          type="button"
          aria-label={`Go to slide ${i + 1}: ${slide.headline}`}
          aria-current={i === index ? 'true' : undefined}
          tabIndex={i === index ? 0 : -1}
          data-cursor="View"
          onClick={() => onSelect(i)}
          className={cn(
            'relative h-12 w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-md outline-2 outline-offset-2 transition-opacity duration-300 lg:h-16 lg:w-24',
            i === index
              ? 'opacity-100 outline-saffron'
              : 'opacity-60 outline-transparent hover:opacity-100',
          )}
        >
          <Image
            src={wixFit(slide.image.src, 400)}
            alt=""
            width={96}
            height={64}
            loading={i < 4 ? 'eager' : 'lazy'}
            fetchPriority="low"
            className="size-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
