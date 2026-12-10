'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Tricolour reading-progress bar under the header, for long articles. Decorative: the scrollbar
 * already tells assistive tech the position.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-[var(--header-h)] z-40 h-[3px] origin-left bg-grad-tricolour"
    />
  );
}
