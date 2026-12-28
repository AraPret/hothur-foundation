'use client';

import { useRef } from 'react';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { PETAL_STEP_DEG } from '@/components/brand/chakra-geometry';
import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

/**
 * The brand's chakra flower, assembled once: its 24 petals drift in from just outside and join
 * around the core, which then settles in. Abstract and hopeful: no skin, no surgery. The whole
 * flower is the server HTML, so reduced motion and no-JS show it complete. Decorative.
 */
export function JoiningPetals({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const tl = gsap.timeline({ paused: true, defaults: { ease: gsapEase.easeOutExpo } });
          el.querySelectorAll<SVGPathElement>('[data-petal]').forEach((petal, i) => {
            // Outwards along the petal's own direction (0 = up, then clockwise).
            const angle = (i * PETAL_STEP_DEG * Math.PI) / 180;
            const distance = 26 + (i % 3) * 9;
            tl.from(
              petal,
              {
                x: Math.sin(angle) * distance,
                y: -Math.cos(angle) * distance,
                opacity: 0,
                duration: duration.linger,
              },
              (i % 8) * 0.07 + Math.floor(i / 8) * 0.05,
            );
          });
          tl.from(
            el.querySelector('[data-core]'),
            { opacity: 0, scale: 0.7, transformOrigin: '50% 50%', duration: duration.cinematic },
            0.7,
          ).from(
            el.querySelector('[data-flower-glow]'),
            { opacity: 0, duration: duration.linger },
            0.4,
          );
          return whenReached(el, 'top 75%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" className={cn('relative isolate aspect-square', className)}>
      <div
        data-flower-glow=""
        className="absolute inset-[-12%] -z-10 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--a1)_22%,transparent),transparent)]"
      />
      <ChakraFlower size="100%" decorative className="overflow-visible" />
    </div>
  );
}
