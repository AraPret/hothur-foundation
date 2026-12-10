import { Color, Vector2, type Texture } from 'three';

import { CHAKRA_COLORS } from '@/components/brand/chakra-geometry';
import { glsl } from '@/components/three/shaders/glsl';

/**
 * Petal dissolve (master plan §8): the next photo opens out of the centre as a 24-petal flower
 * with a noisy edge that glows in the tricolour.
 */
export const vertex = glsl`
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0); // the plane is already clip space
  }
`;

export const fragment = glsl`
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform vec2 uImageResA;
  uniform vec2 uImageResB;
  uniform vec2 uResolution; // CSS px
  uniform vec2 uMouse;      // -1..1, smoothed
  uniform float uProgress;  // 0 = A, 1 = B
  uniform float uZoomA;     // Ken Burns, 1.06 → 1.12
  uniform float uZoomB;
  uniform float uTime;
  uniform float uDarken;
  uniform vec3 uSaffron;
  uniform vec3 uIvory;
  uniform vec3 uGreen;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  // object-fit: cover, plus zoom. The zoom's spare margin absorbs the pointer parallax.
  vec2 coverUv(vec2 uv, vec2 image, float zoom) {
    float screenAspect = uResolution.x / uResolution.y;
    float imageAspect = image.x / image.y;
    vec2 fit = screenAspect > imageAspect
      ? vec2(1.0, imageAspect / screenAspect)
      : vec2(screenAspect / imageAspect, 1.0);
    return (uv - 0.5) * fit / zoom + 0.5 + uMouse * 0.015 * fit;
  }

  vec3 sampleA(vec2 uv) { return texture2D(uTexA, coverUv(uv, uImageResA, uZoomA)).rgb; }
  vec3 sampleB(vec2 uv) { return texture2D(uTexB, coverUv(uv, uImageResB, uZoomB)).rgb; }

  void main() {
    vec3 color;

    if (uProgress <= 0.0) {
      color = sampleA(vUv);
    } else {
      float aspect = uResolution.x / uResolution.y;
      vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
      float radius = length(p) / (0.5 * length(vec2(aspect, 1.0))); // 0 centre, 1 corner
      float theta = atan(p.x, p.y);

      // 24 lobes; faded out at the very centre, where they would alias.
      float lobes = (0.5 + 0.5 * cos(24.0 * theta)) * smoothstep(0.0, 0.25, radius);
      float n = fbm(p * 4.0 + uTime * 0.05) - 0.47;
      float shape = radius - lobes * 0.13 + n * 0.28;

      float distanceIn = mix(-0.35, 1.35, uProgress) - shape; // > 0 inside the flower
      float mask = smoothstep(0.0, 0.015, distanceIn);

      // Up to 2px of RGB shift, strongest mid-transition.
      vec2 shift = vec2(2.0 * sin(uProgress * 3.14159) / uResolution.x, 0.0);
      vec3 a = vec3(sampleA(vUv + shift).r, sampleA(vUv).g, sampleA(vUv - shift).b);
      vec3 b = vec3(sampleB(vUv + shift).r, sampleB(vUv).g, sampleB(vUv - shift).b);
      color = mix(a, b, mask);

      // Tricolour edge: saffron at the top of the screen, ivory across the middle, green below.
      vec3 edgeColor = mix(uGreen, uIvory, smoothstep(0.30, 0.45, vUv.y));
      edgeColor = mix(edgeColor, uSaffron, smoothstep(0.55, 0.70, vUv.y));
      float glow = 1.0 - smoothstep(0.0, 0.06, abs(distanceIn));
      color += edgeColor * glow * glow * 0.9;
    }

    gl_FragColor = vec4(color * (1.0 - uDarken), 1.0);
    #include <colorspace_fragment>
  }
`;

export function createUniforms() {
  return {
    uTexA: { value: null as Texture | null },
    uTexB: { value: null as Texture | null },
    uImageResA: { value: new Vector2(1, 1) },
    uImageResB: { value: new Vector2(1, 1) },
    uResolution: { value: new Vector2(1, 1) },
    uMouse: { value: new Vector2(0, 0) },
    uProgress: { value: 0 },
    uZoomA: { value: 1.06 },
    uZoomB: { value: 1.06 },
    uTime: { value: 0 },
    uDarken: { value: 0 },
    uSaffron: { value: new Color(CHAKRA_COLORS.saffron) },
    uIvory: { value: new Color(CHAKRA_COLORS.ivory) },
    uGreen: { value: new Color(CHAKRA_COLORS.green) },
  };
}

export type PetalUniforms = ReturnType<typeof createUniforms>;
