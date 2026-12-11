'use client';

import { useRef, type ReactNode } from 'react';

import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

export interface TiltCardProps {
  children: ReactNode;
  /** Maximum rotation in degrees. Default 8. */
  max?: number;
  /** Show a soft highlight that follows the pointer. Default true. */
  glare?: boolean;
  className?: string;
}

/**
 * 3D tilt toward the pointer (rotateX/rotateY ±max°) with an optional glare highlight. Off on
 * touch devices and with reduced motion, where the card renders flat.
 */
export function TiltCard({ children, max = 8, glare = true, className }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();
  const enabled = !isTouch && !reduced;

  useGSAP(
    () => {
      const el = ref.current;
      if (!enabled || !el) return;
      let tilt: { x: gsap.QuickToFunc; y: gsap.QuickToFunc } | undefined;
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const vars = { duration: 0.6, ease: 'power3.out' };
        // Set up on first touch, not at load: it makes the browser measure the page.
        if (!tilt) gsap.set(el, { transformPerspective: 900 });
        tilt ??= { x: gsap.quickTo(el, 'rotationX', vars), y: gsap.quickTo(el, 'rotationY', vars) };
        tilt.x(max * (1 - 2 * py));
        tilt.y(max * (2 * px - 1));
        el.style.setProperty('--gx', `${px * 100}%`);
        el.style.setProperty('--gy', `${py * 100}%`);
      };
      const onLeave = () => {
        tilt?.x(0);
        tilt?.y(0);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    },
    { dependencies: [enabled, max], revertOnUpdate: true },
  );

  return (
    <div
      ref={ref}
      className={cn('group/tilt relative', className)}
      data-tilt={enabled ? '' : undefined}
    >
      {children}
      {enabled && glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[radial-gradient(circle_at_var(--gx,50%)_var(--gy,50%),rgb(255_255_255/0.18),transparent_55%)] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover/tilt:opacity-100"
        />
      )}
    </div>
  );
}
