'use client';

import { startTransition, useEffect, useRef, useState } from 'react';

import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { buttonVariants } from '@/components/ui/button-variants';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

import { BloomSVG, RING_TIP } from './BloomSVG';
import { isPreloaderDone, usePreloaderControl } from './PreloaderContext';
import { useAssetProgress } from './useAssetProgress';

/*
 * Timings in seconds. The whole preloader lasts exactly 4s: the intro always plays to the end
 * (3s), then the 1s exit reveals the page. To change the length, scale these together.
 */
const T = {
  handsDraw: 0,
  handsDuration: 0.8,
  bloom: 0.5,
  petalDuration: 0.7,
  /** Delay between petals; the last of 24 starts at bloom + 23 × this. Bloom ends ≈ 2.35s. */
  petalEach: 0.05,
  coreDuration: 0.6,
  /** The progress ring appears; the core starts turning. */
  core: 0.6,
  wordmark: 2.25,
  charDuration: 0.45,
  charEach: 0.035,
  since: 2.45,
  introEnd: 3,
  /** Exit: hands part and the flower grows (0.7s); the 0.9s circular reveal starts 0.1s in. */
  exit: 1,
  /** Total length. The exit starts at cap − exit (= introEnd), loaded or not. */
  cap: 4,
} as const;

/**
 * If hydration arrives this late, the CSS fallback (fade at 2s) is about to hide the overlay
 * anyway: skip the intro rather than restart it.
 */
const LATE_HYDRATION_MS = 1800;

type Phase = 'intro' | 'done';

/**
 * Freeze the page under the overlay; returns the undo. Scrolling stops here; <PreloaderShield>
 * makes the page inert and aria-busy through React state.
 */
function lockPage(setLocked: (locked: boolean) => void): () => void {
  const html = document.documentElement;
  const previousOverflow = html.style.overflow;
  html.style.overflow = 'hidden';
  // As transitions: an urgent context update during hydration makes React hydrate the whole page
  // in one long blocking task instead of small slices.
  startTransition(() => setLocked(true));
  return () => {
    html.style.overflow = previousOverflow;
    startTransition(() => setLocked(false));
  };
}

function focusMain() {
  const main = document.querySelector('main');
  if (!main) return;
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  main.focus({ preventScroll: true });
}

/**
 * The bloom preloader (master plan §4.1–§4.4). Server-rendered as the first element in <body>, so
 * it covers the page from the first frame; hydration hands it to GSAP:
 *
 *   0.0–0.8   cupped hands draw on
 *   0.5–2.35  24 petals bloom in a spiral from 12 o'clock; the violet core pops in
 *   0.6 →     core spokes turn; the ring follows real loading progress
 *   2.25–3.0  wordmark rises, "Since 2011" fades in
 *   3.0–4.0   hands part, the flower grows and its core opens into a circle that reveals the page
 *             (if loading is still running at 3s, the exit starts anyway).
 *
 * Plays on every full page load (entering the site or refreshing); client-side navigation keeps
 * the layout mounted, so moving between pages never replays it. Esc or "Skip intro" jumps to the
 * exit at double speed. With reduced motion: a static flower for 400ms, then a 300ms fade.
 */
export function Preloader() {
  const { markDone, setLocked } = usePreloaderControl();
  // Set when the intro ends on its own (not skipped by late hydration): focus <main> once the
  // shield has released the page.
  const [focusAfterDone, setFocusAfterDone] = useState(false);
  const { lenis } = useLenis();
  // On hydration this is always 'intro', matching the server HTML.
  const [phase, setPhase] = useState<Phase>(() => (isPreloaderDone() ? 'done' : 'intro'));
  const rootRef = useRef<HTMLDivElement>(null);
  const controls = useRef<{ setProgress?: (p: number) => void; skip?: () => void }>({});

  const progress = useAssetProgress(phase === 'intro');

  // Lenis is created by the provider's effect, which runs after ours: react when it appears.
  useEffect(() => {
    if (!lenis) return;
    if (phase === 'intro') lenis.stop();
    else lenis.start();
  }, [lenis, phase]);

  useEffect(() => {
    controls.current.setProgress?.(progress);
  }, [progress]);

  // Runs after the commit that removed the overlay and un-inerted the page.
  useEffect(() => {
    if (phase === 'done' && focusAfterDone) focusMain();
  }, [phase, focusAfterDone]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || phase !== 'intro') return;

      let finished = false;
      let unlock = () => {};
      const finish = (moveFocus: boolean) => {
        if (finished) return;
        finished = true;
        unlock();
        startTransition(() => {
          if (moveFocus) setFocusAfterDone(true);
          setPhase('done');
          markDone();
        });
      };

      // Hydration so late that the CSS fallback has already taken over: done straight away.
      if (performance.now() > LATE_HYDRATION_MS) {
        finish(false);
        return;
      }

      document.documentElement.classList.add('js-preloader');
      unlock = lockPage(setLocked);

      /*
       * Reduced motion: CSS shows the static flower and wordmark from the first frame and fades
       * them out at 0.4–0.7s (preloader.css). Remove the overlay once that fade has ended.
       */
      if (prefersReducedMotion()) {
        const fade = root
          .getAnimations()
          .find((a) => (a as CSSAnimation).animationName === 'preloader-fallback');
        if (!fade || fade.playState === 'finished') {
          finish(true);
          return () => unlock();
        }
        fade.finished.then(
          () => finish(true),
          () => finish(true),
        );
        controls.current.skip = () => fade.finish();
        return () => unlock();
      }

      const q = gsap.utils.selector(root);
      const [handL, handR] = q('[data-hand]');
      const petals = q('[data-petal]');
      const flower = q('[data-flower]');
      const spokes = q('[data-spokes]');
      const ring = q('[data-ring]');
      const ringProgress = q('[data-ring-progress]')[0];
      const ringTip = q('[data-ring-tip]')[0];
      const wordmark = q('.preloader__wordmark');
      const title = q('.preloader__title')[0];
      const since = q('.preloader__since');
      const skipButton = q('.preloader__skip');
      const coreGroup = q('[data-core]');
      const core = q('[data-core] circle')[0];

      /* Real progress → ring, smoothed so it never jumps (or goes backwards). */
      const shown = { value: 0 };
      let target = 0;
      let loaded = false;
      const render = () => {
        const v = shown.value;
        if (ringProgress) ringProgress.style.strokeDashoffset = String(1 - v);
        if (ringTip) {
          ringTip.style.strokeDashoffset = String(RING_TIP - v);
          ringTip.style.opacity = v > 0.005 ? '1' : '0';
        }
        if (!loaded && v >= 0.999) {
          loaded = true;
          maybeExit();
        }
      };
      const toProgress = gsap.quickTo(shown, 'value', {
        duration: 0.8,
        ease: 'power2.out',
        onUpdate: render,
      });
      controls.current.setProgress = (p) => {
        target = Math.max(target, p);
        toProgress(target);
      };
      controls.current.setProgress(progress);

      /* Exit: hands part, flower grows, the core opens into the reveal. */
      let exit: gsap.core.Timeline | null = null;
      const startExit = (speed = 1) => {
        if (exit) {
          exit.timeScale(Math.max(exit.timeScale(), speed));
          return;
        }
        intro.pause();
        capCall.kill();
        // The hole starts exactly at the flower's core, wherever the layout put it.
        const box = core?.getBoundingClientRect();
        if (box) {
          root.style.setProperty('--cx', `${box.left + box.width / 2}px`);
          root.style.setProperty('--cy', `${box.top + box.height / 2}px`);
        }
        root.setAttribute('data-revealing', '');
        exit = gsap
          .timeline({ onComplete: () => finish(true) })
          .to(handL ?? [], { x: -60, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
          .to(handR ?? [], { x: 60, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
          .to(
            flower,
            { scale: 1.4, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.in' },
            0,
          )
          .to([wordmark, ring, skipButton].flat(), { opacity: 0, duration: 0.4 }, 0)
          .fromTo(root, { '--r': '0%' }, { '--r': '150%', duration: 0.9, ease: 'expo.inOut' }, 0.1)
          .timeScale(speed);
      };

      let introDone = false;
      const maybeExit = () => {
        if (introDone && loaded) startExit();
      };

      /* Intro. */
      const split = SplitText.create(title ?? [], { type: 'chars', mask: 'chars' });
      // Petals share one path: rotate and scale each around the flower's centre (its local 0,0).
      const bbox = (petals[0] as SVGGraphicsElement | undefined)?.getBBox();
      const petalOrigin = bbox ? `${-bbox.x}px ${-bbox.y}px` : '50% 100%';

      const spin = gsap.to(spokes, {
        rotation: 360,
        transformOrigin: '50% 50%',
        duration: 6,
        ease: 'none',
        repeat: -1,
        paused: true,
      });

      const intro = gsap
        .timeline()
        .to(
          [handL, handR].filter(Boolean),
          {
            strokeDashoffset: 0,
            duration: T.handsDuration,
            ease: 'power2.inOut',
          },
          T.handsDraw,
        )
        .fromTo(
          petals,
          { scale: 0, rotation: -20, opacity: 0, transformOrigin: petalOrigin },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: T.petalDuration,
            ease: 'back.out(1.6)',
            // PETALS are indexed clockwise from 12 o'clock, so document order is a spiral.
            stagger: { each: T.petalEach, from: 'start' },
          },
          T.bloom,
        )
        .fromTo(
          coreGroup,
          { scale: 0, opacity: 0, transformOrigin: '50% 50%' },
          { scale: 1, opacity: 1, duration: T.coreDuration, ease: 'back.out(1.6)' },
          T.bloom,
        )
        .to(ring, { opacity: 1, duration: 0.4, ease: 'power2.out' }, T.core)
        .call(() => void spin.play(), [], T.core)
        .set(wordmark, { opacity: 1 }, T.wordmark)
        .from(
          split.chars,
          {
            yPercent: 100,
            duration: T.charDuration,
            ease: 'expo.out',
            stagger: { each: T.charEach, from: 'center' },
          },
          T.wordmark,
        )
        .from(since, { opacity: 0, y: 6, duration: 0.5, ease: 'power2.out' }, T.since)
        .call(
          () => {
            introDone = true;
            maybeExit();
          },
          [],
          T.introEnd,
        );

      // Hard cap: start the exit in time to finish by T.cap, loaded or not.
      const capCall = gsap.delayedCall(T.cap - T.exit, () => startExit());

      controls.current.skip = () => startExit(2);
      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') controls.current.skip?.();
      };
      window.addEventListener('keydown', onKey);

      return () => {
        window.removeEventListener('keydown', onKey);
        controls.current = {};
        unlock();
      };
    },
    { scope: rootRef, dependencies: [] },
  );

  if (phase === 'done') return null;

  return (
    <div
      ref={rootRef}
      className="preloader grain"
      role="status"
      aria-live="polite"
      data-preloader=""
    >
      <span className="sr-only">Loading Hothur Foundation</span>
      {/* First focusable element on the page. */}
      <button
        type="button"
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'preloader__skip')}
        onClick={() => controls.current.skip?.()}
      >
        Skip intro
      </button>
      <div className="preloader__stage">
        <BloomSVG className="preloader__svg" />
        <div className="preloader__wordmark" aria-hidden="true">
          <p className="preloader__title font-display font-semibold">HOTHUR FOUNDATION</p>
          <p className="preloader__since text-eyebrow">Since 2011</p>
        </div>
      </div>
    </div>
  );
}
