'use client';

import Autoplay from 'embla-carousel-autoplay';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

import { TricolourLine } from '@/components/brand/TricolourLine';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { usePreloader } from '@/components/preloader/PreloaderContext';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Icon } from '@/components/ui/icon';
import type { HeroSlide } from '@/content/types';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import { createIdleMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { ChakraProgressRing } from './ChakraProgressRing';
import { HERO_QUALITY, heroSrc, SHOW_HERO_CONTROLS, SLIDE_MS, type HeroFrame } from './constants';
import { HeroSlideContent } from './HeroSlideContent';
import { HeroThumbRail } from './HeroThumbRail';
import { SlideTransitionCanvas } from './SlideTransitionCanvas';

/**
 * On a full-screen slider the mouse is nearly always "hovering", so autoplay resumes once the
 * pointer has rested this long on the photo. Over a control ([data-hero-hold]) it stays paused.
 */
const HOVER_IDLE_MS = 3000;

const EMBLA_OPTIONS = { loop: true } as const;

/** Runs autoplay while `playing`. Returns a getter for the timer's progress, for the ring. */
function useAutoplay(api: CarouselApi, playing: boolean) {
  const playingRef = useRef(playing);

  useEffect(() => {
    playingRef.current = playing;
    const autoplay = api?.plugins().autoplay;
    if (playing) autoplay?.play();
    else autoplay?.stop();
  }, [api, playing]);

  // The plugin restarts itself after a drag and when the tab returns; overrule it when paused.
  useEffect(() => {
    if (!api) return;
    const onPlay = () =>
      queueMicrotask(() => {
        if (!playingRef.current) api.plugins().autoplay?.stop();
      });
    api.on('autoplay:play', onPlay);
    return () => {
      api.off('autoplay:play', onPlay);
    };
  }, [api]);

  return useCallback(() => {
    const left = api?.plugins().autoplay?.timeUntilNext() ?? null;
    return left === null ? null : gsap.utils.clamp(0, 1, 1 - left / SLIDE_MS);
  }, [api]);
}

/** `hovered` is true while the pointer is active over the hero (see HOVER_IDLE_MS). */
function useHoverPause() {
  const [hovered, setHovered] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onPointerMove = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    setHovered(true);
    if (!(event.target as Element).closest('[data-hero-hold]')) {
      timer.current = setTimeout(() => setHovered(false), HOVER_IDLE_MS);
    }
  };
  const onPointerLeave = () => {
    clearTimeout(timer.current);
    setHovered(false);
  };
  return { hovered, onPointerMove, onPointerLeave };
}

/**
 * The homepage hero (master plan §6.1): a full-screen photo carousel.
 *
 * Embla owns the index (drag, loop, autoplay) on an invisible layer. What you see is either the
 * WebGL petal dissolve (SlideTransitionCanvas) or, without it, plain photos that crossfade. Slide
 * 1 is server-rendered, so the hero is complete without JavaScript.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const reduced = useReducedMotion();
  const { isDone } = usePreloader();
  const { scrollTo } = useLenis();

  const [api, setApi] = useState<CarouselApi>();
  const [plugins] = useState(() => [
    Autoplay({
      delay: SLIDE_MS,
      playOnInit: false,
      stopOnInteraction: false,
      // Hover and focus are handled here, for the whole hero rather than Embla's own layer.
      stopOnMouseEnter: false,
      stopOnFocusIn: false,
    }),
  ]);

  /* Which slide is showing, and which one it replaced. */
  const [{ index, previous }, setPosition] = useState<{ index: number; previous: number | null }>({
    index: 0,
    previous: null,
  });
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    if (!api) return;
    // Embla starts over when Next.js shows a preserved route again: put it back where it was.
    if (api.selectedScrollSnap() !== indexRef.current) api.scrollTo(indexRef.current, true);
    const onSelect = () => {
      const next = api.selectedScrollSnap();
      setPosition((p) => (p.index === next ? p : { index: next, previous: p.index }));
      api.plugins().autoplay?.reset();
    };
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  /* Autoplay: off while the visitor is using the hero, can't see it, or has paused it. */
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? reduced; // reduced motion starts paused
  const [focused, setFocused] = useState(false);
  const { hovered, onPointerMove, onPointerLeave } = useHoverPause();
  const { ref: inViewRef, inView } = useInView<HTMLElement>({ threshold: 0.3, initial: true });
  const playing = !paused && !hovered && !focused && inView && isDone;
  const getProgress = useAutoplay(api, playing);

  const [webgl, setWebgl] = useState(false);
  const frame = useRef<HeroFrame>({ darken: 0 });

  /* Scrolling away: the text lifts and fades, the photo grows and darkens. */
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const motion = createIdleMotion(root.current, {
        desktop: () => {
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
            onUpdate: () => {
              frame.current.darken = tl.progress() * 0.5;
            },
          });
          tl.to('[data-hero-text]', { y: -80, opacity: 0, duration: 0.6 }, 0)
            .to('[data-hero-visual]', { scale: 1.08, duration: 1 }, 0)
            .to('[data-hero-shade]', { opacity: 0.5, duration: 1 }, 0);
          return () => {
            frame.current.darken = 0;
          };
        },
      });
      return motion.revert;
    },
    { scope: root },
  );

  const setRoot = useCallback(
    (node: HTMLElement | null) => {
      root.current = node;
      inViewRef(node);
    },
    [inViewRef],
  );

  const select = (i: number) => api?.scrollTo(i);
  const upcoming = (index + 1) % slides.length;

  return (
    <section
      ref={setRoot}
      id="hero"
      data-theme="dark"
      data-visual={webgl ? 'webgl' : 'photos'}
      data-playing={playing || undefined}
      aria-roledescription="carousel"
      aria-label="Hothur Foundation highlights"
      className="relative isolate h-[max(100svh,640px)] overflow-hidden bg-brand-navy"
      // Keyboard focus only: clicking "next" with a mouse must not stop the show for good.
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <Carousel
        opts={EMBLA_OPTIONS}
        plugins={plugins}
        setApi={setApi}
        // The section above carries the carousel semantics.
        role={undefined}
        aria-roledescription={undefined}
        className="size-full"
      >
        {/* Photos */}
        <div data-hero-visual="" className="absolute inset-0 -z-10">
          {slides.map((slide, i) => {
            const active = i === index;
            // Slide 1 always exists (it is the LCP image). The rest only load when the photos
            // are what you see: the active one, the one it covers, and the one coming up.
            const needed = active || i === previous || i === upcoming;
            if (i !== 0 && (webgl || !isDone || !needed)) return null;
            return (
              <div
                key={slide.id}
                data-photo={active ? 'active' : undefined}
                className={cn(
                  'absolute inset-0 overflow-hidden',
                  active ? 'z-[1]' : i === previous ? 'z-0' : 'invisible',
                  active && previous !== null && 'hero-slide-enter',
                )}
              >
                <Image
                  src={heroSrc(slide.image)}
                  alt={active ? slide.image.alt : ''}
                  fill
                  sizes="100vw"
                  quality={HERO_QUALITY}
                  className={cn(
                    'object-cover',
                    webgl ? 'scale-[1.03]' : (active || i === previous) && 'hero-kenburns',
                  )}
                  {...(i === 0
                    ? { preload: true, fetchPriority: 'high' as const, 'data-hero-first': '' }
                    : { loading: 'eager' as const })}
                />
              </div>
            );
          })}
          <div data-hero-shade="" className="absolute inset-0 z-[1] bg-brand-navy opacity-0" />
          <SlideTransitionCanvas
            slides={slides}
            index={index}
            frame={frame}
            onActiveChange={setWebgl}
            className="absolute inset-0 z-[2]"
          />
        </div>

        {/* Legibility: a light scrim only where the text sits (bottom left); the rest of the
            photo stays untouched. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(7_11_31/0.85)_0%,rgb(7_11_31/0.45)_25%,transparent_55%),linear-gradient(to_right,rgb(7_11_31/0.4)_0%,transparent_50%)]"
        />

        {/* Embla's drag layer: one empty full-width slide per photo. */}
        <div
          aria-hidden="true"
          data-cursor="Drag"
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing [&>[data-slot=carousel-content]]:h-full"
        >
          <CarouselContent className="ml-0 h-full">
            {slides.map((slide) => (
              <CarouselItem
                key={slide.id}
                role={undefined}
                aria-roledescription={undefined}
                className="h-full pl-0"
              />
            ))}
          </CarouselContent>
        </div>

        {/* Text and controls. Clicks fall through to the drag layer except on the controls.
            Controls come first in the DOM (WAI-ARIA carousel pattern), last on screen. */}
        <div className="pointer-events-none relative flex size-full flex-col justify-end">
          {SHOW_HERO_CONTROLS ? (
            <div
              data-hero-hold=""
              // The bottom 64px sit under the impact panel that overlaps the hero.
              className="pointer-events-auto relative order-2 bg-brand-navy/70 pb-16 backdrop-blur"
            >
              <TricolourLine className="h-px" />
              <div className="container-site flex items-center gap-3 py-2.5 lg:gap-5 lg:py-3">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Previous slide"
                  className="rounded-pill"
                  onClick={() => api?.scrollPrev()}
                >
                  <Icon icon={ArrowLeftIcon} />
                </Button>
                <HeroThumbRail
                  slides={slides}
                  index={index}
                  onSelect={select}
                  className="min-w-0 flex-1"
                />
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Next slide"
                  className="rounded-pill"
                  onClick={() => api?.scrollNext()}
                >
                  <Icon icon={ArrowRightIcon} />
                </Button>
              </div>
            </div>
          ) : (
            // Keeps the text clear of the impact panel that overlaps the hero.
            <div aria-hidden="true" className="order-2 h-16 shrink-0" />
          )}

          <div className="relative order-1 container-site pb-6 lg:pb-10">
            {SHOW_HERO_CONTROLS && (
              <ChakraProgressRing
                headlines={slides.map((slide) => slide.headline)}
                index={index}
                playing={playing}
                paused={paused}
                onTogglePaused={() => setUserPaused(!paused)}
                onSelect={select}
                getProgress={getProgress}
                className="absolute right-4 bottom-6 md:right-8 lg:right-16 lg:bottom-10"
              />
            )}
            <div data-hero-text="">
              <HeroSlideContent slides={slides} index={index} />
            </div>
            <a
              href="#impact"
              data-hero-hold=""
              onClick={(event) => {
                event.preventDefault();
                scrollTo('#impact');
              }}
              className="pointer-events-auto absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 rounded-md text-xs text-fg hover:text-saffron focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chakra lg:flex"
            >
              Scroll
              <span aria-hidden="true" className="relative h-8 w-px overflow-hidden bg-fg/25">
                <span className="absolute inset-0 animate-[scroll-cue_1.8s_ease-in-out_infinite] bg-saffron motion-reduce:animate-none" />
              </span>
            </a>
          </div>

          {/* Announced when the visitor changes slide; silent while autoplaying. */}
          <p aria-live={playing ? 'off' : 'polite'} aria-atomic="true" className="sr-only">
            Slide {index + 1} of {slides.length}: {slides[index]?.headline}
          </p>
        </div>
      </Carousel>
    </section>
  );
}
