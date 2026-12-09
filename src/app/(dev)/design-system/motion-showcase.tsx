'use client';

import { ArrowDown, Heart } from 'lucide-react';
import { useRef, useState } from 'react';

import { ChakraFlower } from '@/components/brand/ChakraFlower';
import { CATEGORY_ICONS } from '@/components/brand/icons';
import { Counter } from '@/components/motion/Counter';
import { ImageReveal } from '@/components/motion/ImageReveal';
import { Magnetic } from '@/components/motion/Magnetic';
import { Marquee } from '@/components/motion/Marquee';
import { Parallax } from '@/components/motion/Parallax';
import { Reveal } from '@/components/motion/Reveal';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { TiltCard } from '@/components/motion/TiltCard';
import { ChakraTorus } from '@/components/three/scenes/ChakraTorus';
import { LazyCanvas } from '@/components/three/LazyCanvas';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useIsLowEnd } from '@/hooks/useIsLowEnd';
import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { gsap } from '@/lib/gsap';

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 border-t pt-10">
      <p className="text-eyebrow">{title}</p>
      {children}
    </div>
  );
}

function Flags() {
  const { lenis } = useLenis();
  const flags = {
    'smooth scroll (Lenis)': !!lenis,
    'reduced motion': useReducedMotion(),
    touch: useIsTouch(),
    'low-end device': useIsLowEnd(),
  };
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-1 text-small" data-testid="motion-flags">
      {Object.entries(flags).map(([k, v]) => (
        <li key={k}>
          <span className="text-fg-muted">{k}:</span>{' '}
          <span className={v ? 'text-green' : 'text-fg-muted'}>{v ? 'on' : 'off'}</span>
        </li>
      ))}
    </ul>
  );
}

function Fallback() {
  return (
    <div className="flex size-full items-center justify-center rounded-panel border bg-grad-dawn">
      <ChakraFlower size={160} label="3D scene fallback: chakra flower" />
    </div>
  );
}

export function MotionShowcase() {
  const { scrollTo } = useLenis();
  const manual = useRef<gsap.core.Timeline | null>(null);
  const [forceFallback, setForceFallback] = useState(false);

  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <Flags />
        <div className="flex flex-wrap gap-3">
          <Button
            size="sm"
            variant="secondary"
            icon={<ArrowDown />}
            onClick={() => scrollTo('#motion-3d')}
          >
            useLenis().scrollTo(&apos;#motion-3d&apos;)
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <a href="#motion-counters">Anchor link → #motion-counters</a>
          </Button>
        </div>
      </div>

      <Block title="SplitHeading">
        <SplitHeading
          text={['Every hand', 'lifts a life']}
          highlight="lifts"
          split="chars"
          className="text-display-l"
        />
        <SplitHeading
          text="Words rise one after another"
          split="words"
          as="h3"
          className="text-h1"
        />
        <SplitHeading
          text="Lines rise inside their own masks, even when the text wraps across several lines at narrow widths"
          split="lines"
          as="h3"
          className="max-w-3xl text-h2"
        />
        <div className="flex items-center gap-4">
          <SplitHeading
            text="Manual trigger"
            split="chars"
            trigger="manual"
            timelineRef={manual}
            as="h3"
            className="text-h2"
          />
          <Button size="sm" variant="secondary" onClick={() => manual.current?.restart()}>
            Play timeline
          </Button>
        </div>
      </Block>

      <Block title="Reveal (staggered children)">
        <Reveal stagger className="grid gap-4 md:grid-cols-3">
          {['Education', 'Healthcare', 'Nutrition'].map((t) => (
            <Card key={t}>
              <CardHeader>
                <CardTitle>{t}</CardTitle>
                <CardDescription>Fades up 40px, 0.1s apart.</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Reveal>
      </Block>

      <Block title="ImageReveal">
        <ImageReveal className="aspect-[16/7] rounded-panel border">
          <div className="flex items-center justify-center bg-grad-chakra">
            <ChakraFlower size={220} decorative />
          </div>
        </ImageReveal>
      </Block>

      <div id="motion-counters" className="scroll-mt-0">
        <Block title="Counter">
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { value: 125000, suffix: '+', label: 'meals served (en-IN grouping)' },
              { value: 3.5, suffix: 'M+', decimals: 1, label: 'lives reached' },
              {
                value: 1234567,
                prefix: '₹',
                format: 'international' as const,
                label: 'international grouping',
              },
            ].map(({ label, ...c }) => (
              <div key={label} className="flex flex-col gap-1">
                <Counter {...c} className="font-display text-h1 text-saffron" />
                <span className="text-small text-fg-muted">{label}</span>
              </div>
            ))}
          </div>
        </Block>
      </div>

      <Block title="Parallax (scrubbed, desktop only)">
        <div className="relative flex h-72 items-center justify-around overflow-hidden rounded-panel border bg-sunken">
          <Parallax speed={30}>
            <ChakraFlower size={120} decorative />
          </Parallax>
          <Parallax speed={-20}>
            <ChakraFlower size={80} variant="outline" decorative className="text-violet" />
          </Parallax>
          <Parallax speed={10}>
            <ChakraFlower size={56} variant="mono" decorative className="text-green" />
          </Parallax>
        </div>
      </Block>

      <Block title="Magnetic · TiltCard (pointer devices only)">
        <div className="flex flex-wrap items-center gap-12">
          <Magnetic>
            <Button size="lg" icon={<Heart />}>
              Donate
            </Button>
          </Magnetic>
          <TiltCard className="w-72 rounded-card">
            <Card className="h-44">
              <CardHeader>
                <CardTitle>Tilt me</CardTitle>
                <CardDescription>±8° with a glare highlight.</CardDescription>
              </CardHeader>
            </Card>
          </TiltCard>
        </div>
      </Block>

      <Block title="Marquee (pauses on hover / focus)">
        <Marquee label="Programme areas" duration={30}>
          {Object.entries(CATEGORY_ICONS).map(([name, Icon]) => (
            <a key={name} href={`#${name}`} className="flex items-center gap-3 text-h4 capitalize">
              <Icon size={28} petalClassName="text-saffron" />
              {name}
            </a>
          ))}
        </Marquee>
        <Marquee label="Reverse direction" direction="right" duration={45} repeat={2}>
          <span className="text-display-l text-fg/15">Every hand lifts a life ·</span>
        </Marquee>
      </Block>

      <div id="motion-3d">
        <Block title="3D: LazyCanvas + R3F test scene">
          <div className="flex items-center gap-4">
            <Button size="sm" variant="secondary" onClick={() => setForceFallback((v) => !v)}>
              {forceFallback ? 'Show 3D scene' : 'Force static fallback'}
            </Button>
            <span className="text-small text-fg-muted">
              Also falls back automatically on low-end devices and with reduced motion.
            </span>
          </div>
          <LazyCanvas
            className="h-96 w-full"
            fallback={<Fallback />}
            forceFallback={forceFallback}
            camera={{ position: [0, 0, 4.2], fov: 45 }}
          >
            <ChakraTorus />
          </LazyCanvas>
        </Block>
      </div>
    </div>
  );
}
