/**
 * No-op tag for GLSL template strings. It returns the string unchanged and exists so editors
 * highlight the shader source (e.g. the "Comment tagged templates" or glsl-literal extensions):
 *
 *   const fragment = glsl`void main() { gl_FragColor = vec4(1.0); }`;
 */
export function glsl(strings: TemplateStringsArray, ...values: Array<string | number>): string {
  return String.raw({ raw: strings }, ...values);
}
