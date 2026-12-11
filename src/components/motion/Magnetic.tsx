'use client';

import { useRef, type ReactNode } from 'react';

import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

export interface MagneticProps {
  children: ReactNode;
  /** Distance in px around the element's edge at which it starts to follow. Default 80. */
  radius?: number;
  /** How far it follows: 0 = not at all, 1 = sticks to the pointer. Default 0.35. */
  strength?: number;
  className?: string;
}

/**
 * Pulls its child towards the pointer when the pointer comes near, with a spring. Off on touch
 * devices and with reduced motion.
 */
export function Magnetic({ children, radius = 80, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();
  const enabled = !isTouch && !reduced;

  useGSAP(
    () => {
      const el = ref.current;
      if (!enabled || !el) return;
      let pull: { x: gsap.QuickToFunc; y: gsap.QuickToFunc } | undefined;
      let held = false;
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const near =
          Math.abs(dx) < rect.width / 2 + radius && Math.abs(dy) < rect.height / 2 + radius;
        if (!near && !held) return;
        held = near;
        const vars = { duration: 0.6, ease: 'back.out(1.7)' };
        pull ??= { x: gsap.quickTo(el, 'x', vars), y: gsap.quickTo(el, 'y', vars) };
        pull.x(near ? dx * strength : 0);
        pull.y(near ? dy * strength : 0);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    },
    { dependencies: [enabled, radius, strength], revertOnUpdate: true },
  );

  return (
    <div
      ref={ref}
      className={cn('inline-block', className)}
      data-magnetic={enabled ? '' : undefined}
    >
      {children}
    </div>
  );
}
