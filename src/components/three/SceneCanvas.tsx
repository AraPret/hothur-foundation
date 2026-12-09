'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useThree, type CanvasProps } from '@react-three/fiber';
import { Suspense, useEffect, useState } from 'react';
import type { Material, Mesh, Texture } from 'three';

export interface SceneCanvasProps extends Omit<CanvasProps, 'dpr' | 'gl'> {
  /** Highest device-pixel-ratio to render at. Lowered to 1 if the frame rate drops. */
  maxDpr?: number;
}

function isTexture(value: unknown): value is Texture {
  return typeof value === 'object' && value !== null && (value as Texture).isTexture === true;
}

/**
 * R3F disposes what it creates from JSX. This also disposes anything added imperatively
 * (<primitive>, loaders) when the canvas unmounts: geometries, materials and their textures.
 */
function DisposeOnUnmount() {
  const scene = useThree((s) => s.scene);
  useEffect(
    () => () => {
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const materials = ([] as Material[]).concat((mesh.material as Material | Material[]) ?? []);
        for (const material of materials) {
          for (const value of Object.values(material)) if (isTexture(value)) value.dispose();
          material.dispose();
        }
      });
    },
    [scene],
  );
  return null;
}

/**
 * The WebGL canvas (client-only; loaded through LazyCanvas). Brand defaults: dpr [1, 1.75],
 * no MSAA, transparent, high-performance GPU. drei's PerformanceMonitor drops to dpr 1 when the
 * FPS falls and restores it when it recovers. On unmount R3F loses the WebGL context, so
 * navigating away leaks nothing.
 */
export function SceneCanvas({ children, maxDpr = 1.75, ...props }: SceneCanvasProps) {
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      dpr={[1, dpr]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: true }}
      {...props}
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(maxDpr)}
        onFallback={() => setDpr(1)}
      />
      <Suspense fallback={null}>{children}</Suspense>
      <DisposeOnUnmount />
    </Canvas>
  );
}

export default SceneCanvas;
