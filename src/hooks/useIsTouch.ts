'use client';

import { useMediaQuery } from './useMediaQuery';

/** true when the primary pointer is coarse (touch). Used to disable hover-only effects. */
export function useIsTouch(): boolean {
  return useMediaQuery('(pointer: coarse)');
}
