'use client';

/**
 * Central GSAP registration. Import gsap/plugins from here (never directly from 'gsap')
 * so plugins are registered exactly once. See master plan §9.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };
