import { Vector2 } from 'three';

import { glsl } from './glsl';

/**
 * The Bloom (master plan §8): particles that form the logo, cupped hands holding the flower. The
 * flower drifts open, then settles into the map of India while the hands scatter and fade away.
 * `position` is where a particle rests (flower: relative to its core; hands: in stage units),
 * `aMap` the map; `aRand` is four randoms per point; `aKind` is 0 for the flower, 1 for the hands.
 */
export const vertex = glsl`
  attribute vec3 aMap;
  attribute vec3 aColorA; // flower
  attribute vec3 aColorB; // map
  attribute vec4 aRand;
  attribute float aKind;

  uniform float uTime;
  uniform float uOpen;   // 0 = closed flower, 1 = drifted apart
  uniform float uMorph;  // 0 = flower, 1 = map
  uniform vec2 uMouse;   // local units
  uniform vec2 uCentre;  // where the closed flower sits, in the logo's hands
  uniform float uSize;   // device px

  varying vec3 vColor;
  varying float vAlpha;

  // A smooth, divergence-free swirl (an ABC flow): the look of curl noise for six sines.
  vec3 curl(vec3 p) {
    return vec3(
      sin(p.z) + cos(p.y),
      sin(p.x) + cos(p.z),
      sin(p.y) + cos(p.x)
    ) * 0.5;
  }

  mat2 turn(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    // Every particle sets off at its own moment.
    float delay = aRand.x * 0.4;
    float m = smoothstep(delay, delay + 0.6, uMorph);

    // Flower: opens outwards and drifts.
    vec3 flower = position;
    // Upright while closed (the logo's saffron stays on top); it twists as it opens.
    flower.xy = turn(uOpen * 0.6) * flower.xy;
    flower.xy *= 1.0 + uOpen * (0.15 + 0.55 * aRand.y);
    flower.z += uOpen * (aRand.z - 0.5) * 1.2;
    vec3 swirl = curl(flower * 4.0 + vec3(uTime * 0.25) + aRand.w * 6.0);
    flower += swirl * (0.008 + uOpen * 0.09);
    flower.xy += uCentre * (1.0 - uOpen); // sits in the hands until it opens

    vec3 p = mix(flower, aMap, m);
    p += curl(p * 3.0 + uTime * 0.2 + aRand.w * 4.0) * sin(m * 3.14159) * 0.22;

    // Hands: hold still while the flower opens, then go the moment the flower sets off for the map:
    // they sink, scatter and fade over the first few percent of the morph.
    float hand = step(0.5, aKind);
    float leave = smoothstep(0.0, 0.08, uMorph - aRand.x * 0.02);
    vec3 held = position + curl(position * 4.0 + vec3(uTime * 0.25) + aRand.w * 6.0) * 0.008;
    held.y -= leave * (0.15 + 0.2 * aRand.y);
    held += curl(held * 3.0 + uTime * 0.2 + aRand.w * 4.0) * leave * 0.2;
    p = mix(p, held, hand);

    // The pointer pushes particles aside.
    vec2 away = p.xy - uMouse;
    float distanceTo = length(away);
    p.xy += away / max(distanceTo, 0.0001) * smoothstep(0.15, 0.0, distanceTo) * 0.08;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float gone = hand * leave; // 1 once a hand particle has faded out
    gl_PointSize = uSize * (0.6 + aRand.w * 0.9) * (5.0 / -mv.z) * step(gone, 0.999);

    vColor = mix(aColorA, aColorB, m * (1.0 - hand));
    float twinkle = 0.85 + 0.15 * sin(uTime * 1.5 + aRand.x * 40.0);
    vAlpha = twinkle * mix(mix(1.0, 0.75, uOpen * (1.0 - m)), 1.0 - leave, hand);
  }
`;

export const fragment = glsl`
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * vAlpha * 0.8);
    #include <colorspace_fragment>
  }
`;

export function createUniforms() {
  return {
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uMorph: { value: 0 },
    uMouse: { value: new Vector2(99, 99) },
    uCentre: { value: new Vector2(0, 0) },
    uSize: { value: 3 },
  };
}

export type BloomUniforms = ReturnType<typeof createUniforms>;
