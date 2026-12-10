'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion, whenVisible } from '@/lib/motion';
import { duration } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface ImageRevealProps {
  /** The media (an <Image>, <img>, <video> or <picture>). It fills the frame. */
  children: ReactNode;
  className?: string;
  delay?: number;
  start?: string;
  /** visible = reveal when on screen; works inside horizontal scrollers. Default scroll. */
  trigger?: 'scroll' | 'visible';
}

/**
 * Wipes media in from the bottom (clip-path inset(100% 0 0 0) → inset(0)) while it settles from
 * scale 1.2 to 1. With reduced motion the image is simply shown.
 */
export function ImageReveal({
  children,
  className,
  delay = 0,
  start = 'top 80%',
  trigger = 'scroll',
}: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const frame = ref.current;
      const media = mediaRef.current;
      if (!frame || !media) return;
      createResponsiveMotion(frame, {
        desktop: () => {
          const tl = gsap.timeline({
            delay,
            defaults: { duration: duration.cinematic, ease: 'expo.out' },
            paused: trigger === 'visible',
            scrollTrigger: trigger === 'scroll' ? { trigger: frame, start, once: true } : undefined,
          });
          tl.fromTo(
            frame,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath' },
          ).fromTo(media, { scale: 1.2 }, { scale: 1, clearProps: 'scale' }, 0);
          // Watch the parent: the frame itself is clipped to nothing until it plays.
          if (trigger === 'visible') return whenVisible(frame.parentElement, () => tl.play());
        },
      });
    },
    { scope: ref, dependencies: [delay, start, trigger], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)} data-image-reveal="">
      <div ref={mediaRef} className="size-full origin-center [&>*]:size-full [&>*]:object-cover">
        {children}
      </div>
    </div>
  );
}
