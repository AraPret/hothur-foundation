'use client';

import { useSyncExternalStore } from 'react';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

let cached: boolean | undefined;

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Software rendering (no usable GPU) is far too slow for full-screen shaders, and browsers
    // don't always admit to it through the flag above.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter?.(info.UNMASKED_RENDERER_WEBGL)) : '';
    const software = /swiftshader|llvmpipe|softpipe|basic render/i.test(renderer);
    // Release the probe context immediately; browsers cap live WebGL contexts.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !software;
  } catch {
    return false;
  }
}

/**
 * Detect devices that should get static fallbacks instead of WebGL and heavy effects: no
 * (hardware) WebGL2, fewer than 4 cores, under 4 GB RAM, Data Saver on, or a 2g/3g connection. Computed once and
 * cached for the session.
 */
export function detectLowEnd(): boolean {
  if (cached !== undefined) return cached;
  if (typeof window === 'undefined') return true;

  // For testing: ?lowend=1 forces the fallbacks, ?lowend=0 forces WebGL and the heavy effects.
  const override = new URLSearchParams(window.location.search).get('lowend');
  if (override === '1' || override === '0') return (cached = override === '1');

  const nav = navigator as NavigatorWithHints;
  const connection = nav.connection;
  cached =
    !hasWebGL2() ||
    (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) ||
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) ||
    connection?.saveData === true ||
    ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
  return cached;
}

/** Test helper: forget the cached result. */
export function resetLowEndCache(): void {
  cached = undefined;
}

const noopSubscribe = () => () => {};

/**
 * true on low-end devices (see detectLowEnd). The server and hydration pass report `true`, so
 * heavy features start in their fallback state and upgrade on capable devices after hydration.
 */
export function useIsLowEnd(): boolean {
  return useSyncExternalStore(noopSubscribe, detectLowEnd, () => true);
}
