'use client';

import { PlayIcon } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { Icon } from '@/components/ui/icon';

const FILM = {
  src: '/videos/ara-lumiere.mp4',
  poster: '/videos/ara-lumiere-poster.webp',
  duration: '2:13',
  durationLabel: '2 minutes 13 seconds',
} as const;

/**
 * The Ara Lumière film. Until it is played only the poster is on the page (the video is 16 MB),
 * so the click both loads and starts it; it then plays with sound and the browser's controls. The
 * film has burned-in subtitles.
 */
export function AraFilm({ name }: { name: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative isolate aspect-video overflow-hidden rounded-panel border border-fg/10 bg-brand-navy shadow-[0_50px_100px_-50px_rgb(7_11_31/0.7)]">
      {playing ? (
        <video
          src={FILM.src}
          poster={FILM.poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="size-full bg-black object-contain"
        >
          {name} film.
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play the ${name} film (${FILM.durationLabel}, with sound)`}
          className="group/film absolute inset-0 block size-full focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-saffron"
        >
          <Image
            src={FILM.poster}
            alt=""
            fill
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover transition-[scale] duration-700 ease-out-expo group-hover/film:scale-[1.03]"
          />
          {/* Soft vignette so the controls read on the white title card. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(7_11_31/0.35)_100%)]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-4 left-4 flex items-center gap-4 md:bottom-8 md:left-8"
          >
            <span className="relative flex items-center justify-center">
              <span className="absolute size-full animate-ping rounded-full bg-saffron/30 motion-reduce:animate-none" />
              <span className="relative flex size-14 items-center justify-center rounded-full bg-saffron text-brand-navy shadow-[0_20px_50px_-10px_rgb(255_153_51/0.8)] transition-[scale] duration-500 ease-out-expo group-hover/film:scale-110 md:size-20">
                <Icon icon={PlayIcon} size={30} className="translate-x-0.5 fill-current" />
              </span>
            </span>
            <span className="rounded-pill bg-brand-navy/85 px-4 py-2 text-small font-semibold text-brand-ivory backdrop-blur-sm">
              Watch the film · {FILM.duration}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
