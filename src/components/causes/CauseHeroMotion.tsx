'use client';

import { useRef, type ReactNode } from 'react';

import { isPreloaderDone, usePreloaderDone } from '@/components/preloader/PreloaderContext';
import { WIPE } from '@/components/transitions/constants';
import { gsap, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion } from '@/lib/motion';
import { duration, gsapEase, stagger } from '@/lib/motion-tokens';

/**
 * The hero's one entrance: each `[data-rise]` child fades and lifts 24px, `[data-hero-art]`
 * (the petals) opens slightly, `[data-hero-portrait]` and `[data-hero-inset]` fade in slowly, `[data-hero-frame]` opens from its
 * centre, the
 * line network's `[data-network-line]` paths draw on, and a framed photo's
 * `[data-hero-veil]` lifts while its `[data-hero-light]` comes up. It waits for the preloader on a full load, and for the Tricolour
 * Wipe to cover the screen on a client navigation. The server HTML is the final state, so the
 * text is readable without JavaScript and with reduced motion (no animation at all).
 */
export function CauseHeroMotion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  // Already done when this mounts = we arrived by client navigation, behind the wipe.
  const arrivedByNavigation = useRef(isPreloaderDone());

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const motion = createResponsiveMotion(el, {
        desktop: () => {
          const tl = gsap.timeline({
            paused: true,
            delay: arrivedByNavigation.current ? WIPE.covered + 0.1 : 0,
            defaults: { ease: gsapEase.easeOutExpo, duration: duration.slow },
          });
          tl.from(el.querySelectorAll('[data-rise]'), {
            y: 24,
            opacity: 0,
            stagger: stagger.cards,
            clearProps: 'transform,opacity',
          });
          const section = el.closest('section');
          const art = section?.querySelector('[data-hero-art]');
          if (art) {
            tl.from(art, { opacity: 0, scale: 0.94, rotate: -6, duration: duration.cinematic }, 0);
          }
          // The portrait: a slow, plain fade (no zoom, no wipe across the face), then its edge light.
          const portrait = section?.querySelector('[data-hero-portrait]');
          if (portrait) {
            tl.from(
              portrait,
              { opacity: 0, y: 12, duration: duration.linger, ease: gsapEase.out },
              0,
            );
            const edge = portrait.querySelector('[data-hero-edge]');
            if (edge)
              tl.from(edge, { opacity: 0, duration: duration.linger, ease: gsapEase.drift }, 0.6);
          }
          // A small inset photo (Trafficking): the same slow, plain fade.
          const inset = section?.querySelector('[data-hero-inset]');
          if (inset)
            tl.from(inset, { opacity: 0, y: 12, duration: duration.linger, ease: gsapEase.out }, 0);
          // A framed landscape photo (Child Marriage): it opens gently from its centre, never zooms.
          const frame = section?.querySelector('[data-hero-frame]');
          if (frame) {
            tl.fromTo(
              frame,
              { opacity: 0, clipPath: 'inset(9% 9% 9% 9% round 12px)' },
              {
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0% round 0px)',
                duration: duration.linger,
                ease: gsapEase.out,
                clearProps: 'opacity,clipPath',
              },
              0,
            );
          }
          // The line network behind it draws on once, a few lines at a time (phones show fewer).
          const lines = [...(section?.querySelectorAll('[data-network-line]') ?? [])].filter(
            (line) => line.getBoundingClientRect().width + line.getBoundingClientRect().height > 0,
          );
          if (lines.length) {
            tl.from(
              lines,
              {
                drawSVG: 0,
                duration: duration.draw,
                ease: 'power2.inOut',
                stagger: { amount: 1.4, from: 'random' },
              },
              0.2,
            );
          }
          // A framed photo: the navy veil lifts slowly, then the accent light comes up on the face.
          const veil = section?.querySelector('[data-hero-veil]');
          if (veil)
            tl.fromTo(
              veil,
              { opacity: 1 },
              { opacity: 0, duration: duration.ambient, ease: gsapEase.drift },
              0,
            );
          const light = section?.querySelector('[data-hero-light]');
          if (veil && light) {
            tl.from(light, { opacity: 0, duration: duration.linger, ease: gsapEase.drift }, 1.2);
          }
          timeline.current = tl;
          if (isPreloaderDone()) tl.play();
          return () => {
            timeline.current = null;
          };
        },
      });
      return () => motion.revert();
    },
    { scope: ref },
  );

  usePreloaderDone(() => {
    timeline.current?.play();
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
