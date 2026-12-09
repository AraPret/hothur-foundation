'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { spring } from '@/lib/motion-tokens';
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
 * 3D tilt toward the pointer (rotateX/rotateY ±max°) with an optional glare highlight, using
 * Framer Motion. Off on touch devices and with reduced motion, where the card renders flat.
 */
export function TiltCard({ children, max = 8, glare = true, className }: TiltCardProps) {
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();
  const enabled = !isTouch && !reduced;

  // Pointer position over the card, 0..1 on each axis (0.5 = centre).
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(255 255 255 / 0.18), transparent 55%)`;
  const glareOpacity = useSpring(0, spring);

  if (!enabled) {
    return <div className={cn('relative', className)}>{children}</div>;
  }

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerEnter={() => glareOpacity.set(1)}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn('relative [transform-style:preserve-3d]', className)}
      data-tilt=""
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg, opacity: glareOpacity }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] mix-blend-soft-light"
        />
      )}
    </motion.div>
  );
}
