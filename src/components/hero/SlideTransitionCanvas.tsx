'use client';

import dynamic from 'next/dynamic';
import { getImageProps } from 'next/image';
import { Component, useCallback, useState, type ReactNode, type RefObject } from 'react';

import { HERO_FIRST_IMAGE, HERO_GL_READY_EVENT } from '@/components/preloader/useAssetProgress';
import { LazyCanvas } from '@/components/three/LazyCanvas';
import type { HeroSlide } from '@/content/types';
import { cn } from '@/lib/utils';

import { HERO_QUALITY, heroSrc, type HeroFrame } from './constants';

// Pulls in three.js, so it loads with the canvas rather than with the page.
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false });

/** Anything that throws inside the canvas (e.g. WebGL creation) falls back to the photos. */
class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The image optimizer's URL for a photo, sized to cover this screen. */
function coverUrl(slide: HeroSlide): string {
  const { props } = getImageProps({
    src: heroSrc(slide.image),
    alt: '',
    fill: true,
    sizes: '100vw',
    quality: HERO_QUALITY,
  });
  const { width = 16, height = 9 } = slide.image;
  const cssWidth = Math.max(window.innerWidth, window.innerHeight * (width / height));
  const wanted = Math.min(2560, cssWidth * Math.min(window.devicePixelRatio, 2));
  const candidates = (props.srcSet ?? '').split(', ').map((entry) => {
    const [url = '', w = '0'] = entry.split(' ');
    return { url, width: Number.parseInt(w, 10) };
  });
  return candidates.find((c) => c.width >= wanted)?.url ?? props.src;
}

const announceReady = () => window.dispatchEvent(new Event(HERO_GL_READY_EVENT));

export interface SlideTransitionCanvasProps {
  slides: HeroSlide[];
  index: number;
  frame: RefObject<HeroFrame>;
  /** true once the canvas shows the photo; false if WebGL fails or is lost. */
  onActiveChange: (active: boolean) => void;
  className?: string;
}

/**
 * WebGL layer of the hero: draws the current photo and the petal dissolve between photos. It sits
 * above the plain photos and covers them once its first frame is drawn. On low-end devices, with
 * reduced motion or if WebGL fails it renders nothing, and the photos crossfade instead.
 */
export function SlideTransitionCanvas({
  slides,
  index,
  frame,
  onActiveChange,
  className,
}: SlideTransitionCanvasProps) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleReady = useCallback(() => {
    setReady(true);
    onActiveChange(true);
    announceReady();
  }, [onActiveChange]);

  const handleError = useCallback(() => {
    setFailed(true);
    onActiveChange(false);
    announceReady(); // never hold the preloader for a failure
  }, [onActiveChange]);

  const urlFor = useCallback(
    (i: number) => {
      // Slide 1 is already downloaded: it is the page's LCP image.
      const first = i === 0 ? document.querySelector<HTMLImageElement>(HERO_FIRST_IMAGE) : null;
      if (first?.currentSrc) return first.currentSrc;
      const slide = slides[i];
      return slide ? coverUrl(slide) : '';
    },
    [slides],
  );

  return (
    <CanvasBoundary onError={handleError}>
      <LazyCanvas
        orthographic
        maxDpr={2}
        rootMargin="0px"
        fallback={null}
        forceFallback={failed}
        className={cn(
          'pointer-events-none transition-opacity duration-300',
          ready && !failed ? 'opacity-100' : 'opacity-0',
          className,
        )}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', () => {
            // R3F also loses the context on purpose when it unmounts; that is not a failure.
            if (canvas.isConnected) handleError();
          });
        }}
      >
        <HeroScene
          urlFor={urlFor}
          count={slides.length}
          index={index}
          frame={frame}
          onReady={handleReady}
          onError={handleError}
        />
      </LazyCanvas>
    </CanvasBoundary>
  );
}
