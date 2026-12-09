# Shaders

GLSL lives here as TypeScript template strings. There's no loader to configure, it works with
Turbopack, and it tree-shakes like any other module.

```ts
import { glsl } from './glsl';

export const fragment = glsl`
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <colorspace_fragment>
  }
`;
```

Conventions:

- One file per effect, exporting `vertex` and `fragment` (and a `createUniforms()` helper when
  uniforms need three.js objects).
- Prefix uniforms `u`, varyings `v`.
- Pass brand colours as `THREE.Color` uniforms built from `CHAKRA_COLORS`
  (`src/components/brand/chakra-geometry.ts`). End fragment shaders with
  `#include <colorspace_fragment>` so they match the sRGB output of the rest of the site.
- Keep shaders mobile-friendly: no loops with dynamic bounds, `mediump` where precision allows.
- `glsl` is a no-op tag. It returns the string unchanged and only enables syntax highlighting.
