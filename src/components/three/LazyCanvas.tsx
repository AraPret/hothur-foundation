'use client';

import dynamic from 'next/dynamic';
import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';

import { useInView } from '@/hooks/useInView';
import { useIntent } from '@/hooks/useIntent';
import { useIsLowEnd } from '@/hooks/useIsLowEnd';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

import type { SceneCanvasProps } from './SceneCanvas';

// three.js and R3F only load in the browser, and only when a canvas is about to appear.
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

export interface LazyCanvasProps extends Omit<SceneCanvasProps, 'frameloop'> {
  /**
   * Static stand-in (image, SVG, gradient). Shown on low-end devices, with reduced motion, before
   * hydration, and if `forceFallback` is set. Required: every 3D scene needs one.
   */
  fallback: ReactNode;
  /** Shown while the three.js chunk downloads. Defaults to `fallback`. */
  loading?: ReactNode;
  /** Always show the fallback (e.g. a user toggle). */
  forceFallback?: boolean;
  /** Mount the canvas when it gets this close to the viewport. Default '200px'. */
  rootMargin?: string;
  /** Classes for the wrapper, which sizes the canvas. */
  className?: string;
}

/**
 * The only way to put a 3D scene on the page (master plan §8):
 * - Falls back to `fallback` on low-end devices (useIsLowEnd) and with reduced motion.
 * - Waits to load three.js and create a WebGL context until the wrapper nears the viewport.
 * - Stops rendering when off-screen (frameloop 'never') and resumes ('always') when visible.
 * - Releases the WebGL context when its route is hidden by client-side navigation.
 */
/** 3D waits for the visitor's first move, tap or scroll (useIntent), so it never slows loading. */
export function LazyCanvas(props: LazyCanvasProps) {
  const intent = useIntent();
  // Even checking what the GPU can do costs a WebGL context, so that waits too.
  if (intent) return <ActiveCanvas {...props} />;
  return (
    <div className={cn('relative', props.className)} data-lazy-canvas="pending">
      {props.fallback}
    </div>
  );
}

function ActiveCanvas({
  fallback,
  loading,
  forceFallback = false,
  rootMargin = '200px',
  className,
  ...canvasProps
}: LazyCanvasProps) {
  const lowEnd = useIsLowEnd();
  const reduced = useReducedMotion();
  const { ref: nearRef, inView: near } = useInView({ rootMargin });
  const { ref: viewRef, inView } = useInView();
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      nearRef(node);
      viewRef(node);
    },
    [nearRef, viewRef],
  );
  const [mounted, setMounted] = useState(false);
  if (near && !mounted) setMounted(true); // first approach: mount, and keep it mounted

  // Next.js (cacheComponents) keeps recently visited routes mounted but hidden in <Activity>,
  // which only cleans up effects. R3F deliberately keeps its WebGL context alive in that state, so
  // a hidden route would hold GPU memory (and could keep rendering). Drop the canvas when the route
  // is hidden; R3F releases a root removed while hidden. Recreate it when the route is shown.
  const [active, setActive] = useState(true);
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setActive(true);
    });
    return () => {
      cancelled = true;
      setActive(false);
    };
  }, []);

  const showFallback = forceFallback || lowEnd || reduced;

  return (
    <div
      ref={ref}
      className={cn('relative', className)}
      data-lazy-canvas={showFallback ? 'fallback' : mounted && active ? 'canvas' : 'pending'}
    >
      {showFallback || !mounted || !active ? (
        fallback
      ) : (
        <Suspense fallback={loading ?? fallback}>
          <SceneCanvas frameloop={inView ? 'always' : 'never'} {...canvasProps} />
        </Suspense>
      )}
    </div>
  );
}
