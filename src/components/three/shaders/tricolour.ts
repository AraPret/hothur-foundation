import { Color } from 'three';

import { CHAKRA_COLORS } from '@/components/brand/chakra-geometry';

import { glsl } from './glsl';

/** Tricolour bands by object-space height (saffron top, ivory middle, green bottom), with a
 * violet Fresnel rim and simple diffuse light. */
export const vertex = glsl`
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const fragment = glsl`
  uniform vec3 uSaffron;
  uniform vec3 uIvory;
  uniform vec3 uGreen;
  uniform vec3 uViolet;
  uniform float uExtent;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    float t = clamp(vPos.y / uExtent * 0.5 + 0.5, 0.0, 1.0); // 0 = bottom, 1 = top
    vec3 color = mix(uGreen, uIvory, smoothstep(0.30, 0.36, t));
    color = mix(color, uSaffron, smoothstep(0.64, 0.70, t));

    float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.5);
    color = mix(color, uViolet, rim * 0.8);

    float light = 0.55 + 0.45 * max(dot(vNormal, normalize(vec3(0.4, 0.8, 0.6))), 0.0);
    gl_FragColor = vec4(color * light, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createUniforms(extent: number) {
  return {
    uSaffron: { value: new Color(CHAKRA_COLORS.saffron) },
    uIvory: { value: new Color(CHAKRA_COLORS.ivory) },
    uGreen: { value: new Color(CHAKRA_COLORS.green) },
    uViolet: { value: new Color(CHAKRA_COLORS.coreInner) },
    uExtent: { value: extent },
  };
}
