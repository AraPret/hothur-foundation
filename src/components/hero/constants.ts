import { wixFit } from '@/content/media';
import type { ContentImage } from '@/content/types';

/** How long each slide stays, in ms. */
export const SLIDE_MS = 6500;
/** Petal dissolve duration, in seconds. */
export const TRANSITION_S = 1.4;

/**
 * Shows the slide ring (with its pause button) and the thumbnail bar (with its arrows). Hidden for
 * now; set to true to bring them back.
 */
export const SHOW_HERO_CONTROLS: boolean = false;

/** Image optimizer quality for the hero photos (allowed in next.config `images.qualities`). */
export const HERO_QUALITY = 90;

/** Full-screen version of a slide's photo: capped, because some originals are 16 MB. */
export function heroSrc(image: ContentImage): string {
  return (image.width ?? 0) > 2560 ? wixFit(image.src, 2560) : image.src;
}

/** Shared, mutable per-frame values: written by the scroll animation, read by the WebGL loop. */
export interface HeroFrame {
  /** 0 → 0.5 as the hero scrolls away. */
  darken: number;
}
