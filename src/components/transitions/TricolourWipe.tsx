'use client';

import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { CHAKRA_COLORS } from '@/components/brand/chakra-geometry';
import { useReducedMotion } from '@/hooks/useReducedMotion';

import { WIPE } from './constants';

const BANDS = [CHAKRA_COLORS.saffron, CHAKRA_COLORS.ivory, CHAKRA_COLORS.green];

/**
 * The Tricolour Wipe (master plan §4.5): three diagonal bands sweep across on every route change.
 *
 * It follows the pathname from the root layout rather than living in a template, because
 * templates only remount for their own segment (/causes/a → /causes/b would not) and
 * cacheComponents keeps visited routes mounted but hidden. <PageEnter> in the templates fades the
 * new page in underneath. Never plays on the first load: the preloader covers that.
 */
export function TricolourWipe() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [nav, setNav] = useState({ path: pathname, id: 0 });
  const [finished, setFinished] = useState(0);

  // Adjusting state while rendering puts the bands in the same commit as the new page.
  if (nav.path !== pathname) setNav({ path: pathname, id: nav.id + 1 });

  if (reduced || nav.id === finished) return null;

  return (
    <div
      key={nav.id}
      aria-hidden="true"
      data-wipe=""
      className="pointer-events-none fixed inset-0 z-[95] overflow-clip"
      style={{ viewTransitionName: 'tricolour-wipe' }}
    >
      {BANDS.map((color, i) => (
        <motion.div
          key={color}
          className="absolute inset-y-0 -left-[30%] w-[160%]"
          style={{ backgroundColor: color, skewX: -12 }}
          // ±100% of 160vw parks a band just off screen, skew included, even on tall phones.
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: WIPE.band, delay: i * WIPE.stagger, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={i === BANDS.length - 1 ? () => setFinished(nav.id) : undefined}
        />
      ))}
      <motion.div
        className="absolute inset-0 grid place-items-center"
        initial={{ scale: 0, rotate: 0 }}
        animate={{ scale: [0, 1, 1, 0], rotate: 180 }}
        transition={{ duration: WIPE.total, ease: 'linear', times: [0.3, 0.45, 0.6, 0.75] }}
      >
        <ChakraFlower size={72} decorative />
      </motion.div>
    </div>
  );
}
