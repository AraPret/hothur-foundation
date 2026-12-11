import { INDIA_MAP } from '@/content/indiaMap';
import { INDIA_PATH } from '@/content/indiaPath';
import { PIN_COLOR, type MapPin } from '@/content/reach';

import { MapPinLabel } from './MapPinLabel';

/** Static map of India with pins: what low-end devices, reduced motion and no-JS get. */
export function ReachMap({ pins }: { pins: MapPin[] }) {
  const milan = pins.find((pin) => pin.kind === 'world');
  const mumbai = pins.find((pin) => pin.name === 'Mumbai');
  const { width, height } = INDIA_MAP;
  return (
    <div className="relative mx-auto h-full" style={{ aspectRatio: `${width} / ${height}` }}>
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
