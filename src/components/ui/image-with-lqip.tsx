'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

import type { ContentImage } from '@/content/types';
import { cn } from '@/lib/utils';

export interface ImageWithLQIPProps extends Omit<
  ImageProps,
  'src' | 'alt' | 'placeholder' | 'blurDataURL'
> {
  image: Pick<ContentImage, 'src' | 'alt' | 'width' | 'height'>;
  /** Tiny blurred preview (data URL, e.g. from Sanity's metadata.lqip). Without it a skeleton shows. */
  lqip?: string;
  /** Classes for the wrapper, which sizes the image (give it a size or aspect ratio). */
  wrapperClassName?: string;
}

/**
 * An image that loads gracefully (master plan §4.6): a blurred preview (or skeleton shimmer) holds
 * its space, then the real image fades in over it. The wrapper reserves the space, so there is no
 * layout shift. For the hero's first image use next/image with `preload` directly instead.
 */
export function ImageWithLQIP({
  image,
  lqip,
  wrapperClassName,
  className,
  fill,
  sizes,
  onLoad,
  ...props
}: ImageWithLQIPProps) {
  const [loaded, setLoaded] = useState(false);
  const sized = !fill && image.width && image.height;

  return (
    <div
      className={cn('relative overflow-hidden bg-fg/8', wrapperClassName)}
      style={sized ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
    >
      {lqip ? (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 scale-110 bg-cover bg-center blur-xl transition-opacity duration-700 ease-out-expo',
            loaded && 'opacity-0',
          )}
          style={{ backgroundImage: `url(${lqip})` }}
        />
      ) : (
        !loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent_0%,color-mix(in_oklab,var(--fg)_8%,transparent)_50%,transparent_100%)] bg-size-[200%_100%] bg-no-repeat motion-reduce:animate-none"
          />
        )
      )}
      <Image
        src={image.src}
        alt={image.alt}
        {...(sized ? { width: image.width, height: image.height } : { fill: true })}
        sizes={sizes ?? '(min-width: 1024px) 50vw, 100vw'}
        className={cn(
          'relative object-cover transition-opacity duration-700 ease-out-expo motion-reduce:transition-none',
          sized ? 'h-full w-full' : '',
          loaded ? 'opacity-100' : 'opacity-0',
          className,
        )}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        {...props}
      />
    </div>
  );
}
