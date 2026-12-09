'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Mesh } from 'three';

import { createUniforms, fragment, vertex } from '../shaders/tricolour';

const RADIUS = 1;
const TUBE = 0.38;

/** Test scene: a slowly rotating torus in the chakra flower's colours. */
export function ChakraTorus() {
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(() => createUniforms(RADIUS + TUBE), []);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.6;
  });

  return (
    <mesh ref={mesh} rotation={[0.35, 0, 0]}>
      <torusGeometry args={[RADIUS, TUBE, 64, 128]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}
