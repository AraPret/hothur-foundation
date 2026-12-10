'use client';

import { animate } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef, ViewTransition, type ReactNode } from 'react';

import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { ScrollTrigger } from '@/lib/gsap';
import { duration, ease } from '@/lib/motion-tokens';

import { WIPE } from './constants';

/* Shared by every template, so it spans route groups. Only written in the browser. */
let lastPath: string | null = null;
let historyNavigation = false;
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    historyNavigation = true;
  });
}

/**
 * Page entrance for the route templates (master plan §4.5): behind the Tricolour Wipe, the new
 * page fades up. Reduced motion gets a 150ms crossfade. Nothing happens on the first load.
 *
 * Progressive enhancement: where the View Transitions API exists, <ViewTransition> keeps a
 * snapshot of the old page on screen until the bands cover it (CSS in globals.css). Elsewhere,
 * and on back/forward, only the Framer Motion animation plays.
 */
export function PageEnter({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { lenis } = useLenis();
  const lenisRef = useRef(lenis);
  useLayoutEffect(() => {
    lenisRef.current = lenis;
  });

  // A layout effect runs before paint, so the new page is hidden before it can flash. It also
  // re-runs when Next.js shows a preserved (hidden) route again.
  useLayoutEffect(() => {
    const el = ref.current;
    const firstLoad = lastPath === null;
    const samePath = lastPath === pathname;
    lastPath = pathname;
    const fromHistory = historyNavigation;
    historyNavigation = false;
    if (!el || firstLoad || samePath) return;

    // New pages start at the top; #hash links and back/forward keep their own position.
    if (!fromHistory && !window.location.hash) {
      window.scrollTo(0, 0);
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    }

    // Drop ScrollTriggers orphaned by the old page (useGSAP reverts its own).
    for (const trigger of ScrollTrigger.getAll()) {
      if (trigger.trigger && !trigger.trigger.isConnected) trigger.kill();
    }

    const reduced = prefersReducedMotion();
    el.style.opacity = '0';
    const entrance = reduced
      ? animate(el, { opacity: [0, 1] }, { duration: 0.15 })
      : animate(
          el,
          { opacity: [0, 1], y: [24, 0] },
          { duration: duration.base, delay: WIPE.covered, ease: ease.easeOutExpo },
        );
    entrance.then(() => {
      // Leave no transform behind: it would trap position: fixed children.
      el.style.opacity = '';
      el.style.transform = '';
      ScrollTrigger.refresh();
    });
  }, [pathname]);

  return (
    <ViewTransition default="none" enter="page-enter" exit="page-exit">
      <div ref={ref} data-page="" className="flex flex-1 flex-col">
        {children}
      </div>
    </ViewTransition>
  );
}
