'use client';

import dynamic from 'next/dynamic';
import { useCallback, useRef, useState, type ReactNode } from 'react';

import { LOGO_ASPECT, LOGO_LAYERS, REACH_ART } from '@/components/brand/logo-art';
import type { BloomFrame } from '@/components/three/BloomScene';
import { LazyCanvas } from '@/components/three/LazyCanvas';
import { Container } from '@/components/ui/container';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import type { MapPin } from '@/content/reach';
import type { Office } from '@/content/types';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

// Pulls in three.js: loads with the canvas, not with the page.
const BloomScene = dynamic(() => import('@/components/three/BloomScene'), { ssr: false });

/* Same values as BLOOM_CAMERA in BloomScene, which must not be imported here (three.js). */
const CAMERA = { position: [0, 0, 5] as [number, number, number], fov: 40 };

/** One logo layer, placed in the stage where bloom-data puts the particles (REACH_ART). */
function LogoLayer({ src, className }: { src: string; className?: string }) {
  return (
    // Plain <img>: small, pre-sized WebP layers that must line up to the pixel with the canvas.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn('absolute left-1/2 max-w-none -translate-x-1/2 select-none', className)}
      style={{
        top: `${REACH_ART.top * 100}%`,
        height: `${REACH_ART.height * 100}%`,
        width: `${REACH_ART.height * LOGO_ASPECT * 100}%`,
      }}
    />
  );
}

function Step({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh items-end pb-20 lg:items-center lg:pb-0">
      <Container>
        <div data-reach-step="" className="max-w-md xl:max-w-lg">
          {children}
        </div>
      </Container>
    </div>
  );
}

interface ReachSectionProps {
  offices: Office[];
  pins: MapPin[];
  /** The static <ReachMap>, rendered on the server so its outline stays out of the JavaScript. */
  map: ReactNode;
  /** Headline figures for step 2, e.g. "730+". */
  programmes: string;
  beneficiaries: string;
}

/**
 * The Bloom and our reach (master plan §6.1 item 7, §8): three screens of copy scroll over a
 * sticky stage where the logo's flower opens and becomes a map of India.
 *
 * Two versions share the same layout and height, so switching between them moves nothing:
 * - the static one (server HTML, low-end devices, reduced motion): a flower that stays for the
 *   first two screens, then the map;
 * - the WebGL one, drawn on top once ready, driven by scroll.
 */
export function ReachSection({ offices, pins, map, programmes, beneficiaries }: ReachSectionProps) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<BloomFrame>({ open: 0, morph: 0, pins: 0, dolly: 0 });
  const [webgl, setWebgl] = useState(false);
  const [failed, setFailed] = useState(false);
  const small = useMediaQuery('(max-width: 1023px)');

  const onReady = useCallback(() => setWebgl(true), []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const motion = createLazyMotion(el, {
        desktop: () => {
          const f = frame.current;
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
              onUpdate: () => el.style.setProperty('--pins', f.pins.toFixed(3)),
            })
            .to('[data-hands]', { opacity: 0, yPercent: 30, duration: 0.15 }, 0.15)
            .to(f, { open: 1, duration: 0.35, ease: 'sine.inOut' }, 0.18)
            .to(f, { morph: 1, duration: 0.38 }, 0.48)
            .to(f, { pins: 1, duration: 0.1 }, 0.86)
            .to(f, { dolly: 1, duration: 1 }, 0);

          // Copy fades in as it arrives and out as it leaves; the last step stays.
          const steps = gsap.utils.toArray<HTMLElement>('[data-reach-step]', el);
          steps.forEach((step, i) => {
            gsap.from(step, {
              opacity: 0,
              y: 60,
              ease: 'none',
              scrollTrigger: { trigger: step, start: 'top 95%', end: 'top 65%', scrub: true },
            });
            if (i === steps.length - 1) return;
            gsap.fromTo(
              step,
              { opacity: 1 },
              {
                opacity: 0,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: {
                  trigger: step,
                  start: 'bottom 35%',
                  end: 'bottom 10%',
                  scrub: true,
                },
              },
            );
          });

          return () => {
            Object.assign(f, { open: 0, morph: 0, pins: 0, dolly: 0 });
            el.style.removeProperty('--pins');
          };
        },
      });
      return motion.revert;
    },
    { scope: root },
  );

  return (
    <Section
      ref={root}
      id="reach"
      theme="dark"
      padding="none"
      contained={false}
      aria-label="Our reach"
      className="grid cv-auto [contain-intrinsic-size:auto_300svh]"
    >
      {/* Static stage */}
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col">
        <div className="h-[200svh]">
          <div className="sticky top-0 h-svh overflow-hidden">
            {/* The logo: hands (they lower away on scroll) and the flower. The particles take
                over from both once they are drawn. */}
            <div className="reach-stage" aria-hidden="true">
              <div data-hands="" className="absolute inset-0">
                {[LOGO_LAYERS.handLeft, LOGO_LAYERS.handRight].map((src) => (
                  <LogoLayer
                    key={src}
                    src={src}
                    className={cn('transition-opacity duration-500', webgl && 'opacity-0')}
                  />
                ))}
              </div>
              <LogoLayer
                src={LOGO_LAYERS.flower}
                className={cn('transition-opacity duration-500', webgl && 'opacity-0')}
              />
            </div>
          </div>
        </div>
        <div className="flex-1">
          <div
            className={cn(
              'sticky top-0 h-svh transition-opacity duration-500',
              webgl && 'opacity-0',
            )}
          >
            <div className="reach-stage" aria-hidden={webgl || undefined}>
              {map}
            </div>
          </div>
        </div>
      </div>

      {/* WebGL stage */}
      <div className="pointer-events-none col-start-1 row-start-1 min-w-0">
        <div className="sticky top-0 h-svh">
          <LazyCanvas
            camera={CAMERA}
            rootMargin="100% 0px"
            fallback={null}
            forceFallback={failed}
            className={cn(
              'absolute inset-0 transition-opacity duration-500',
              webgl ? 'opacity-100' : 'opacity-0',
            )}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              canvas.addEventListener('webglcontextlost', () => {
                // R3F also loses the context on purpose when it unmounts.
                if (!canvas.isConnected) return;
                setFailed(true);
                setWebgl(false);
              });
            }}
          >
            <BloomScene
              count={small ? 12_000 : 20_000}
              pins={pins}
              frame={frame}
              onReady={onReady}
            />
          </LazyCanvas>
          {/* Keeps the copy readable over the particles on narrow screens. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-bg via-bg/80 to-transparent lg:hidden"
          />
        </div>
      </div>

      {/* Copy */}
      <div className="relative z-10 col-start-1 row-start-1 min-w-0">
        <Step>
          <SectionHeading
            eyebrow="Our reach"
            title="Held by many hands"
            highlight="hands"
            size="h1"
            description="Twenty-four petals, one flower. Everything we do begins with hands that give."
          />
        </Step>
        <Step>
          <SectionHeading
            title="Growing since 2011"
            highlight="2011"
            size="h1"
            description={`${programmes} programmes and ${beneficiaries} beneficiaries, and still opening outward.`}
          />
        </Step>
        <Step>
          <SectionHeading
            title="Rooted in Karnataka, reaching India & the world"
            highlight="Karnataka"
            size="h1"
            description="Three offices in Karnataka, programmes in New Delhi and Mumbai, and Ara Lumière at Milan Fashion Week."
          />
          <ul
            aria-label="Our offices"
            className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-small lg:mt-6 lg:flex-col"
          >
            {offices.map((office) => (
              <li key={office.id} className="border-l-2 border-saffron pl-3">
                <span className="font-semibold">{office.city}</span>
                <span className="block text-fg-muted max-lg:sr-only">
                  {office.addressLines.join(', ')}, {office.city} {office.postalCode}
                </span>
              </li>
            ))}
          </ul>
        </Step>
      </div>
    </Section>
  );
}
