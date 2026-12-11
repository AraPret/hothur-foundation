'use client';

import Image from 'next/image';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { Testimonial } from '@/content/types';
import { blurProps } from '@/lib/image';

export function VoicesCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <Carousel aria-label="Testimonials" opts={{ loop: true }}>
      <CarouselContent>
        {testimonials.map((voice) => (
          <CarouselItem key={`${voice.name}-${voice.quote}`} className="lg:basis-1/2">
            <figure className="flex h-full flex-col gap-6 rounded-panel border bg-elevated p-8">
              <blockquote className="text-body-l">
                <p>“{voice.quote}”</p>
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-4">
                {voice.photo?.consent === true && (
                  <Image
                    src={voice.photo.src}
                    alt={voice.photo.alt}
                    width={56}
                    height={56}
                    className="size-14 rounded-pill object-cover"
                    {...blurProps(voice.photo)}
                  />
                )}
                <span>
                  <span className="block font-semibold">{voice.name}</span>
                  {voice.role && <span className="text-small text-fg-muted">{voice.role}</span>}
                </span>
              </figcaption>
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-6 flex gap-3">
        <CarouselPrevious className="static size-11 translate-y-0" />
        <CarouselNext className="static size-11 translate-y-0" />
      </div>
    </Carousel>
  );
}
