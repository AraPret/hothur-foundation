'use client';

import { useRef } from 'react';

import { useIntent } from '@/hooks/useIntent';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';

/** Body class that hides the native cursor (rules in globals.css). */
const BODY_CLASS = 'has-custom-cursor';

/**
 * Saffron dot with a trailing ring (master plan §5). Elements with `data-cursor="View"` (or
 * "Drag", "Donate"…) grow the ring and show that word; over images it blends by difference.
 * Desktop with a fine pointer only, and never with reduced motion.
 */
export function CustomCursor() {
  const intent = useIntent();
  const desktop = useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  return intent && desktop && !reduced ? <Cursor /> : null;
}

function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const follow = { duration: 0.35, ease: 'power3.out' };
    const ringX = gsap.quickTo(ring.current, 'x', follow);
    const ringY = gsap.quickTo(ring.current, 'y', follow);
    const dotX = gsap.quickSetter(dot.current, 'x', 'px');
    const dotY = gsap.quickSetter(dot.current, 'y', 'px');

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const { clientX: x, clientY: y } = event;
      if (!el.dataset.visible) {
        // First appearance: start here instead of flying in from the corner.
        gsap.set([ring.current, dot.current], { x, y });
        el.dataset.visible = 'true';
        // Hide the native cursor only now that ours is on screen.
        document.body.classList.add(BODY_CLASS);
      }
      ringX(x);
      ringY(y);
      dotX(x);
      dotY(y);
      const target = event.target instanceof Element ? event.target : null;
      const label = target?.closest('[data-cursor]')?.getAttribute('data-cursor') ?? '';
      el.toggleAttribute('data-label', label !== '');
      el.toggleAttribute('data-image', label === '' && target?.tagName === 'IMG');
      if (label && word.current) word.current.textContent = label;
    };
    const onLeave = () => {
      delete el.dataset.visible;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove(BODY_CLASS);
    };
  });

  const layer =
    'pointer-events-none fixed top-0 left-0 z-[90] opacity-0 transition-opacity duration-200 group-data-[visible]/cursor:opacity-100 group-data-[image]/cursor:mix-blend-difference';

  return (
    <div ref={root} aria-hidden="true" data-custom-cursor="" className="group/cursor">
      <div ref={ring} className={layer}>
        <div className="flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border border-brand-saffron transition-[width,height,background-color] duration-300 ease-out-expo group-data-[label]/cursor:size-20 group-data-[label]/cursor:bg-brand-saffron">
          <span
            ref={word}
            className="hidden text-xs font-semibold text-brand-navy group-data-[label]/cursor:block"
          />
        </div>
      </div>
      <div ref={dot} className={layer}>
        <div className="size-2 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-brand-saffron group-data-[label]/cursor:opacity-0" />
      </div>
    </div>
  );
}
