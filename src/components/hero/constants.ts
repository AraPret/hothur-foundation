import { wixFit } from '@/content/media';
import type { ContentImage } from '@/content/types';

/** How long each slide stays, in ms. */
export const SLIDE_MS = 6500;
/** Petal dissolve duration, in seconds. */
export const TRANSITION_S = 1.4;

/** Full-screen version of a slide's photo: capped, because some originals are 16 MB. */
export function heroSrc(image: ContentImage): string {
  return (image.width ?? 0) > 2560 ? wixFit(image.src, 2560) : image.src;
}

/** Shared, mutable per-frame values: written by the scroll animation, read by the WebGL loop. */
export interface HeroFrame {
  /** 0 → 0.5 as the hero scrolls away. */
  darken: number;
}
