'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';

import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { spring } from '@/lib/motion-tokens';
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
 * Pulls its child towards the pointer when the pointer comes near, with a spring. It's a
 * component-state effect, so it uses Framer Motion (§7.1). Off on touch devices and with reduced
 * motion.
 */
export function Magnetic({ children, radius = 80, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();
  const enabled = !isTouch && !reduced;

  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const near =
        Math.abs(dx) < rect.width / 2 + radius && Math.abs(dy) < rect.height / 2 + radius;
      x.set(near ? dx * strength : 0);
      y.set(near ? dy * strength : 0);
    };
    const reset = () => {
      x.set(0);
      y.set(0);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [enabled, radius, strength, x, y]);

  if (!enabled) {
    return <div className={cn('inline-block', className)}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={cn('inline-block', className)}
      data-magnetic=""
    >
      {children}
    </motion.div>
  );
}
