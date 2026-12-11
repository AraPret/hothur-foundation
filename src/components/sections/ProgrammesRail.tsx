'use client';

import type { ReactNode } from 'react';

import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { useInView } from '@/hooks/useInView';

const OPTIONS = { dragFree: true, align: 'start', containScroll: 'trimSnaps' } as const;
const ASLEEP = { active: false } as const;

/** Free-dragging row. The cards are rendered on the server and passed in. */
export function ProgrammesRail({ children, label }: { children: ReactNode[]; label: string }) {
  // Embla measures every card when it starts: wait until the visitor is close.
  const { ref, inView } = useInView({ rootMargin: '400px', once: true });
  return (
    <Carousel
      ref={ref}
      opts={inView ? OPTIONS : ASLEEP}
      aria-label={label}
      data-cursor="Drag"
      className="cursor-grab"
    >
      <CarouselContent className="py-3">
        {children.map((child, i) => (
          <CarouselItem key={i} className="basis-[82%] sm:basis-[46%] lg:basis-[30%]">
            {child}
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
