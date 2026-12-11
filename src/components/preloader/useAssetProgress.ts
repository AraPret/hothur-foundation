'use client';

import { useEffect, useState } from 'react';

import { detectLowEnd } from '@/hooks/useIsLowEnd';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';

/** Fired by the hero's WebGL scene once its shaders have compiled and the first frame is drawn. */
export const HERO_GL_READY_EVENT = 'hero:gl-ready';

/** Selector for the hero's first image. The hero renders it with next/image `preload`. */
export const HERO_FIRST_IMAGE = 'img[data-hero-first]';

/**
 * The hero marks itself with `data-hero-gl` when it will mount a WebGL scene. Without it there is
 * no shader to wait for, so that task counts as done.
 */
export const HERO_GL_MARKER = '[data-hero-gl]';

interface Task {
  weight: number;
  run: () => Promise<unknown>;
}

function fontsReady(): Promise<unknown> {
  return document.fonts?.ready ?? Promise.resolve();
}

function heroImageReady(): Promise<unknown> {
  const img = document.querySelector<HTMLImageElement>(HERO_FIRST_IMAGE);
  if (!img) return Promise.resolve();
  // decode() waits for the download too, and rejects for a broken image: count that as done,
  // the page must still reveal.
  return img.decode().catch(() => undefined);
}

function heroGlReady(): Promise<unknown> {
  // The marker first: detectLowEnd() starts the graphics driver, which can block for over a second.
  if (!document.querySelector(HERO_GL_MARKER) || prefersReducedMotion() || detectLowEnd()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener(HERO_GL_READY_EVENT, resolve, { once: true });
  });
}

const TASKS: Task[] = [
  { weight: 0.25, run: fontsReady },
  { weight: 0.5, run: heroImageReady },
  { weight: 0.25, run: heroGlReady },
];

/**
 * Real loading progress for the preloader (master plan §4.2): fonts, the hero's first image and
 * the hero's WebGL scene, weighted 0.25 / 0.5 / 0.25. Returns 0–1; it only ever increases.
 * Smoothing for display happens in the preloader (gsap.quickTo).
 */
export function useAssetProgress(enabled = true): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let total = 0;
    for (const task of TASKS) {
      task
        .run()
        .catch(() => undefined)
        .then(() => {
          if (cancelled) return;
          total = Math.min(1, total + task.weight);
          setProgress(total);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return progress;
}
