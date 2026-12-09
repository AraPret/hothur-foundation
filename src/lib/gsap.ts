'use client';

/**
 * The only place GSAP is imported from (master plan §7.1). Registers every plugin once and sets
 * the brand defaults.
 *
 * Rules:
 *   - import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap' — never from 'gsap'.
 *   - Create tweens, timelines and ScrollTriggers only inside useGSAP(), which reverts them on
 *     unmount. Never create a ScrollTrigger at module scope or in a plain useEffect.
 *
 * GSAP's bonus plugins (SplitText, DrawSVG, …) have been free since 3.13.
 */
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { duration } from './motion-tokens';

const REGISTERED = Symbol.for('hothur.gsap.registered');
type FlaggedGsap = typeof gsap & { [REGISTERED]?: true };

if (typeof window !== 'undefined' && !(gsap as FlaggedGsap)[REGISTERED]) {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);
  gsap.defaults({ ease: 'expo.out', duration: duration.slow });
  (gsap as FlaggedGsap)[REGISTERED] = true;
  // Debug handle for leak checks: in the console, `__hothurMotion.ScrollTrigger.getAll().length`
  // should drop back to 0 after navigating to a page without animations (used by the e2e tests).
  (window as Window & { __hothurMotion?: unknown }).__hothurMotion = { gsap, ScrollTrigger };
}

export { DrawSVGPlugin, gsap, ScrollTrigger, SplitText, useGSAP };
