import { LOGO_CANVAS, LOGO_CORE, LOGO_LAYERS } from '@/components/brand/logo-art';

export { LOGO_LAYERS };

/*
 * The preloader artwork (master plan §4.1) in one 400 × 400 SVG, drawn in its finished state:
 * the real logo (cupped hands holding the tricolour flower), cut into three layers by
 * scripts/extract-logo.ts so the hands and the flower can move on their own. preloader.css
 * hides the animated parts until GSAP plays them, so the same markup is the no-JS and
 * reduced-motion picture too.
 *
 * Layout (viewBox units): the mark is centred in the square, the progress ring circles it, and
 * the flower's violet core (CORE) is where the exit reveal opens.
 */

export const BLOOM_VIEWBOX = 400;

const ART_WIDTH = 236;
const ART_HEIGHT = (ART_WIDTH * LOGO_CANVAS.height) / LOGO_CANVAS.width;
const ART = { x: (BLOOM_VIEWBOX - ART_WIDTH) / 2, y: (BLOOM_VIEWBOX - ART_HEIGHT) / 2 };

/** Centre of the ring: the middle of the square. */
const RING_CENTRE = BLOOM_VIEWBOX / 2;
export const RING_RADIUS = 172;
/** The flower's core in viewBox units: the flower blooms and grows around it. */
export const CORE = {
  x: ART.x + LOGO_CORE.x * ART_WIDTH,
  y: ART.y + LOGO_CORE.y * ART_HEIGHT,
} as const;

/** Length of the saffron tip at the head of the progress ring, as a fraction of the ring. */
export const RING_TIP = 0.015;

function Layer({ href, ...props }: { href: string } & React.SVGProps<SVGImageElement>) {
  return (
    <image
      href={href}
      x={ART.x}
      y={ART.y}
      width={ART_WIDTH}
      height={ART_HEIGHT}
      preserveAspectRatio="xMidYMid meet"
      {...props}
    />
  );
}

export function BloomSVG({ className }: { className?: string }) {
  const c = RING_CENTRE;
  return (
    <svg
      viewBox={`0 0 ${BLOOM_VIEWBOX} ${BLOOM_VIEWBOX}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Progress ring: faint track, chakra-blue progress, saffron tip. Starts at 12 o'clock. */}
      <g data-ring="" transform={`rotate(-90 ${c} ${c})`} fill="none" strokeLinecap="round">
        <circle
          cx={c}
          cy={c}
          r={RING_RADIUS}
          stroke="#FAF7F0"
          strokeOpacity={0.08}
          strokeWidth={2}
        />
        <circle
          data-ring-progress=""
          cx={c}
          cy={c}
          r={RING_RADIUS}
          stroke="#6B7CFF"
          strokeOpacity={0.6}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray="1 2"
        />
        <circle
          data-ring-tip=""
          cx={c}
          cy={c}
          r={RING_RADIUS}
          stroke="#FF9933"
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={`${RING_TIP} 2`}
        />
      </g>

      {/* The hands, behind the flower. */}
      <Layer href={LOGO_LAYERS.handLeft} data-hand="left" />
      <Layer href={LOGO_LAYERS.handRight} data-hand="right" />

      {/* The flower. The outer group is what GSAP blooms and grows; the inner one breathes. */}
      <g data-flower="">
        <g data-flower-breath="">
          <Layer href={LOGO_LAYERS.flower} />
        </g>
      </g>

      {/* The core's position, for the exit reveal. */}
      <circle data-core="" cx={CORE.x} cy={CORE.y} r={1} fill="none" />
    </svg>
  );
}
