import Image from 'next/image';
import type { CSSProperties } from 'react';

import { cn } from '@/lib/utils';

import { LOGO_ASPECT, LOGO_LAYERS } from './logo-art';

export interface LogoArtProps {
  className?: string;
  style?: CSSProperties;
  /** Rendered width, for the image optimizer (a `sizes` value). Default 50vw. */
  sizes?: string;
  /** Accessible name. Without it the artwork is decorative. */
  label?: string;
}

/**
 * The full logo artwork: cupped hands holding the tricolour flower, drawn from the same three
 * layers the preloader animates. Its box keeps the artwork's aspect ratio: size it with a width
 * or a height.
 */
export function LogoArt({ className, style, sizes = '50vw', label }: LogoArtProps) {
  const layers = [LOGO_LAYERS.handLeft, LOGO_LAYERS.handRight, LOGO_LAYERS.flower];
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('relative block select-none', className)}
      style={{ aspectRatio: LOGO_ASPECT, ...style }}
    >
      {layers.map((src) => (
        <Image key={src} src={src} alt="" fill sizes={sizes} className="object-contain" />
      ))}
    </span>
  );
}

export interface LogoFlowerProps {
  /** Width and height in px, or any CSS length. Default 40. */
  size?: number | string;
  className?: string;
  /** Accessible name. Without it the flower is decorative. */
  label?: string;
}

/** The logo's flower alone, square and centred on its violet core: for small marks and spinners. */
export function LogoFlower({ size = 40, className, label }: LogoFlowerProps) {
  return (
    <Image
      src={LOGO_LAYERS.flowerMark}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      width={typeof size === 'number' ? size : 384}
      height={typeof size === 'number' ? size : 384}
      className={cn('shrink-0 select-none', className)}
      style={{ width: size, height: size }}
    />
  );
}
