'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

/** Body class that hides the native cursor (rules in globals.css). */
const BODY_CLASS = 'has-custom-cursor';

/**
 * Saffron dot with a trailing ring (master plan §5). Elements with `data-cursor="View"` (or
 * "Drag", "Donate"…) grow the ring and show that word; over images it blends by difference.
 * Desktop with a fine pointer only, and never with reduced motion.
 */
export function CustomCursor() {
  const desktop = useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  return desktop && !reduced ? <Cursor /> : null;
}

function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 400, damping: 32, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 400, damping: 32, mass: 0.5 });
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [overImage, setOverImage] = useState(false);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x.set(event.clientX);
      y.set(event.clientY);
      // Hide the native cursor only now that ours is on screen.
      document.body.classList.add(BODY_CLASS);
      setVisible(true);
      const target = event.target instanceof Element ? event.target : null;
      setLabel(target?.closest('[data-cursor]')?.getAttribute('data-cursor') ?? null);
      setOverImage(target?.tagName === 'IMG');
    };
    const onLeave = () => setVisible(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove(BODY_CLASS);
    };
  }, [x, y]);

  const layer = cn(
    'pointer-events-none fixed top-0 left-0 z-[90] transition-opacity duration-200',
    visible ? 'opacity-100' : 'opacity-0',
    overImage && !label && 'mix-blend-difference',
  );

  return (
    <div aria-hidden="true" data-custom-cursor="">
      <motion.div style={{ x: ringX, y: ringY }} className={layer}>
        <div
          className={cn(
            'flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border border-brand-saffron transition-[width,height,background-color] duration-300 ease-out-expo',
            label ? 'size-20 bg-brand-saffron' : 'size-9',
          )}
        >
          {label && <span className="text-xs font-semibold text-brand-navy">{label}</span>}
        </div>
      </motion.div>
      <motion.div style={{ x, y }} className={layer}>
        <div
          className={cn(
            'size-2 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-brand-saffron transition-opacity',
            label && 'opacity-0',
          )}
        />
      </motion.div>
    </div>
  );
}
