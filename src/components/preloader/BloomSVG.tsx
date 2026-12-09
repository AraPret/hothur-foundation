import {
  BAND_FILL,
  CHAKRA_COLORS,
  CORE_RADIUS,
  HUB_RADIUS,
  PETAL_PATH,
  PETALS,
  SPOKE_INNER,
  SPOKE_OUTER,
} from '@/components/brand/chakra-geometry';
import { HANDS_SIZE, LEFT_HAND_PATH, RIGHT_HAND_PATH } from '@/components/brand/CuppedHands';

/*
 * The preloader artwork (master plan §4.1) in one 400 × 400 SVG, drawn in its finished state.
 * preloader.css hides the animated parts until GSAP plays them, so the same markup is the no-JS
 * and reduced-motion picture too.
 *
 * Layout (viewBox units): the flower is centred on BLOOM_CENTRE, the progress ring is concentric
 * with it, and the cupped hands sit below, their fingertips cradling the lowest petals.
 */

export const BLOOM_VIEWBOX = 400;
/** Centre of the flower, its core and the progress ring. The exit reveal starts here. */
export const BLOOM_CENTRE = { x: 200, y: 185 } as const;
/** Flower scale from the chakra-geometry space (petal tips at r ≈ 82 → ≈ 98 here). */
const FLOWER_SCALE = 1.2;
export const RING_RADIUS = 150;
const HANDS_ORIGIN = { x: BLOOM_CENTRE.x - HANDS_SIZE.width / 2, y: 210 } as const;

/** Length of the saffron tip at the head of the progress ring, as a fraction of the ring. */
export const RING_TIP = 0.015;

export function BloomSVG({ className }: { className?: string }) {
  const { x, y } = BLOOM_CENTRE;
  return (
    <svg
      viewBox={`0 0 ${BLOOM_VIEWBOX} ${BLOOM_VIEWBOX}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient
          id="bloom-core"
          cx="0"
          cy="0"
          r={CORE_RADIUS}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={CHAKRA_COLORS.coreInner} />
          <stop offset="1" stopColor={CHAKRA_COLORS.coreOuter} />
        </radialGradient>
      </defs>

      {/* Progress ring: faint track, chakra-blue progress, saffron tip. Starts at 12 o'clock. */}
      <g data-ring="" transform={`rotate(-90 ${x} ${y})`} fill="none" strokeLinecap="round">
        <circle
          cx={x}
          cy={y}
          r={RING_RADIUS}
          stroke="#FAF7F0"
          strokeOpacity={0.08}
          strokeWidth={2}
        />
        <circle
          data-ring-progress=""
          cx={x}
          cy={y}
          r={RING_RADIUS}
          stroke="#6B7CFF"
          strokeOpacity={0.6}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray="1 2"
        />
        <circle
          data-ring-tip=""
          cx={x}
          cy={y}
          r={RING_RADIUS}
          stroke="#FF9933"
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={`${RING_TIP} 2`}
        />
      </g>

      {/* The flower. The outer group places it; the inner one is what GSAP scales on exit. */}
      <g transform={`translate(${x} ${y}) scale(${FLOWER_SCALE})`}>
        <g data-flower="">
          {PETALS.map(({ index, rotation, band }) => (
            <g key={index} transform={`rotate(${rotation})`}>
              <path
                d={PETAL_PATH}
                data-petal={index}
                fill={BAND_FILL[band]}
                stroke={band === 'middle' ? CHAKRA_COLORS.ivoryStroke : undefined}
                strokeWidth={1}
              />
            </g>
          ))}
          <g data-core="">
            <circle r={CORE_RADIUS} fill="url(#bloom-core)" />
            <g
              data-spokes=""
              stroke={CHAKRA_COLORS.spoke}
              strokeOpacity={0.6}
              strokeWidth={1.4}
              strokeLinecap="round"
            >
              {PETALS.map(({ index, rotation }) => (
                <line
                  key={index}
                  x1={0}
                  y1={-SPOKE_INNER}
                  x2={0}
                  y2={-SPOKE_OUTER}
                  transform={`rotate(${rotation})`}
                />
              ))}
            </g>
            <circle r={HUB_RADIUS} fill={CHAKRA_COLORS.spoke} />
          </g>
        </g>
      </g>

      {/* Cupped hands, ivory line art drawn on with stroke-dashoffset. */}
      <g
        transform={`translate(${HANDS_ORIGIN.x} ${HANDS_ORIGIN.y})`}
        fill="none"
        stroke="#FAF7F0"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path data-hand="left" d={LEFT_HAND_PATH} pathLength={1} />
        <path data-hand="right" d={RIGHT_HAND_PATH} pathLength={1} />
      </g>
    </svg>
  );
}
