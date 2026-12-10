import type { CSSProperties } from 'react';

import { INDIA_MAP, INDIA_PATH } from '@/content/indiaMap';
import { PIN_COLOR, PIN_LABEL, type MapPin } from '@/content/reach';
import { cn } from '@/lib/utils';

/** A glowing dot with its place name, centred on its (0 × 0) anchor. */
export function MapPinLabel({ pin }: { pin: MapPin }) {
  return (
    <span className="relative block" style={{ '--pin': PIN_COLOR[pin.kind] } as CSSProperties}>
      <span
        aria-hidden="true"
        className="absolute size-2.5 -translate-1/2 rounded-pill bg-[var(--pin)] shadow-[0_0_12px_3px_var(--pin)]"
      />
      <span
        className={cn(
          'absolute top-0 -translate-y-1/2 rounded-sm bg-brand-navy/80 px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-brand-ivory',
          pin.side === 'left' ? 'right-3' : 'left-3',
        )}
      >
        {pin.name}
        <span className="sr-only">: {PIN_LABEL[pin.kind]}</span>
      </span>
    </span>
  );
}

/** Static map of India with pins: what low-end devices, reduced motion and no-JS get. */
export function ReachMap({ pins, hidden }: { pins: MapPin[]; hidden?: boolean }) {
  const milan = pins.find((pin) => pin.kind === 'world');
  const mumbai = pins.find((pin) => pin.name === 'Mumbai');
  const { width, height } = INDIA_MAP;
  return (
    <div
      aria-hidden={hidden || undefined}
      className="relative mx-auto h-full"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="size-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="reach-map" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF9933" />
            <stop offset="0.5" stopColor="#FAF7F0" />
            <stop offset="1" stopColor="#138808" />
          </linearGradient>
        </defs>
        <path
          d={INDIA_PATH}
          fill="url(#reach-map)"
          fillOpacity="0.22"
          stroke="url(#reach-map)"
          strokeWidth="2.5"
        />
        {mumbai && milan && (
          <path
            d={`M${mumbai.x} ${mumbai.y} Q-10 420 ${milan.x} ${milan.y}`}
            fill="none"
            stroke={PIN_COLOR.world}
            strokeWidth="3"
            strokeDasharray="14 10"
          />
        )}
      </svg>
      {pins.map((pin) => (
        <div
          key={pin.name}
          className="absolute"
          style={{
            left: `${((pin.x / width) * 100).toFixed(2)}%`,
            top: `${((pin.y / height) * 100).toFixed(2)}%`,
          }}
        >
          <MapPinLabel pin={pin} />
        </div>
      ))}
    </div>
  );
}
