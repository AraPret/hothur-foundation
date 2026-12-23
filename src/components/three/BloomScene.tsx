'use client';

import { Html, QuadraticBezierLine } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  AdditiveBlending,
  type BufferGeometry,
  type Camera,
  type Group,
  type Material,
  type Object3D,
  type ShaderMaterial,
} from 'three';

import { MapPinLabel } from '@/components/sections/MapPinLabel';
import { PIN_COLOR, type MapPin } from '@/content/reach';
import { useIsTouch } from '@/hooks/useIsTouch';

import { createBloom, FLOWER_CENTRE, loadIndia, loadLogo, mapToStage } from './bloom-data';
import { createUniforms, fragment, vertex, type BloomUniforms } from './shaders/bloom';

/** Scroll-driven values: written by the section's ScrollTrigger, read every frame. */
export interface BloomFrame {
  open: number;
  morph: number;
  pins: number;
  dolly: number;
}

export const BLOOM_CAMERA = { position: [0, 0, 5] as [number, number, number], fov: 40 };
/** Height of the view at the particles' depth, in world units. */
const VIEW_HEIGHT = 2 * BLOOM_CAMERA.position[2] * Math.tan((BLOOM_CAMERA.fov * Math.PI) / 360);

/** The stage square on screen, in px. Mirrors `.reach-stage` in globals.css. */
function stageRect(width: number, height: number) {
  return width >= 1024
    ? { size: Math.min(width * 0.52, height * 0.82), x: width * 0.7, y: height * 0.5 }
    : { size: Math.min(width * 0.88, height * 0.52), x: width * 0.5, y: height * 0.36 };
}

function update(u: BloomUniforms, time: number, frame: BloomFrame, size: number, mouse: XY) {
  u.uTime.value = time;
  u.uOpen.value = frame.open;
  u.uMorph.value = frame.morph;
  u.uSize.value = size;
  u.uMouse.value.set(mouse.x, mouse.y);
}

function dolly(camera: Camera, amount: number) {
  // In towards the opening flower, and back out for the map.
  camera.position.z = BLOOM_CAMERA.position[2] - 0.35 * Math.sin(amount * Math.PI);
}

function fade(line: Object3D | null, opacity: number) {
  if (!line) return;
  line.visible = opacity > 0.01;
  (line as unknown as { material: Material }).material.opacity = opacity;
}

interface XY {
  x: number;
  y: number;
}

/** Pointer in stage units; far away when there is none. */
function useStagePointer(scale: number, stage: XY) {
  const canvas = useThree((state) => state.gl.domElement);
  const touch = useIsTouch();
  const pointer = useRef<XY>({ x: 99, y: 99 });
  useEffect(() => {
    if (touch) return;
    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const worldPerPx = VIEW_HEIGHT / rect.height;
      pointer.current = {
        x: ((event.clientX - rect.left - stage.x) * worldPerPx) / scale,
        y: (-(event.clientY - rect.top - stage.y) * worldPerPx) / scale,
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [canvas, scale, stage.x, stage.y, touch]);
  return pointer;
}

export interface BloomSceneProps {
  count: number;
  pins: MapPin[];
  frame: RefObject<BloomFrame>;
  /** The flower is on screen. */
  onReady: () => void;
}

/**
 * The logo in particles (hands holding the flower) → India, with pins and the arc to Milan. The
 * flower becomes the map; the hands fade away as it forms. Rendered by ReachSection.
 */
export function BloomScene({ count, pins, frame, onReady }: BloomSceneProps) {
  const size = useThree((state) => state.size);
  const group = useRef<Group>(null);
  const geometry = useRef<BufferGeometry>(null);
  const material = useRef<ShaderMaterial>(null);
  const arc = useRef<Object3D>(null);
  const announced = useRef(false);
  /** The flower's particles are in place: until then, nothing is worth showing. */
  const flowerReady = useRef(false);

  const data = useMemo(() => createBloom(count), [count]);
  const [uniforms] = useState(() => {
    const u = createUniforms();
    u.uCentre.value.set(FLOWER_CENTRE.x, FLOWER_CENTRE.y);
    return u;
  });

  const stage = stageRect(size.width, size.height);
  const worldPerPx = VIEW_HEIGHT / size.height;
  const scale = (stage.size / 2) * worldPerPx;
  const pointer = useStagePointer(scale, stage);

  useEffect(() => {
    const controller = new AbortController();
    const refresh = (names: string[]) => {
      for (const name of names) {
        const attribute = geometry.current?.getAttribute(name);
        if (attribute) attribute.needsUpdate = true;
      }
    };
    // Without the logo's particles the section keeps its static logo.
    loadLogo(data, controller.signal)
      .then(() => {
        refresh(['position', 'aColorA', 'aMap', 'aColorB']);
        flowerReady.current = true;
      })
      .catch(() => undefined);
    loadIndia(data, controller.signal)
      .then(() => refresh(['aMap', 'aColorB']))
      .catch(() => undefined); // the flower still works without the map
    return () => controller.abort();
  }, [data]);

  useFrame(({ camera, clock, viewport }) => {
    const u = material.current?.uniforms as unknown as BloomUniforms | undefined;
    if (!u) return;
    const pointSize = Math.max(1.6, stage.size / 260) * viewport.dpr;
    update(u, clock.elapsedTime, frame.current, pointSize, pointer.current);
    dolly(camera, frame.current.dolly);
    fade(arc.current, frame.current.pins);
    if (!announced.current && flowerReady.current) {
      announced.current = true;
      requestAnimationFrame(onReady); // after the draw that compiles the shader
    }
  });

  const milan = pins.find((pin) => pin.kind === 'world');
  const mumbai = pins.find((pin) => pin.name === 'Mumbai');

  return (
    <group
      ref={group}
      scale={scale}
      position={[
        (stage.x - size.width / 2) * worldPerPx,
        (size.height / 2 - stage.y) * worldPerPx,
        0,
      ]}
    >
      <points key={count} frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[data.flower, 3]} />
          <bufferAttribute attach="attributes-aMap" args={[data.map, 3]} />
          <bufferAttribute attach="attributes-aColorA" args={[data.flowerColor, 3]} />
          <bufferAttribute attach="attributes-aColorB" args={[data.mapColor, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[data.rand, 4]} />
          <bufferAttribute attach="attributes-aKind" args={[data.kind, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
          blending={AdditiveBlending}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </points>

      {mumbai && milan && (
        <QuadraticBezierLine
          ref={arc as never}
          start={mapToStage(mumbai.x, mumbai.y)}
          mid={mapToStage(-10, 420)}
          end={mapToStage(milan.x, milan.y)}
          color={PIN_COLOR.world}
          lineWidth={1.5}
          dashed
          dashSize={0.03}
          gapSize={0.02}
          transparent
          opacity={0}
        />
      )}
      {pins.map((pin) => (
        <Html key={pin.name} position={mapToStage(pin.x, pin.y)} zIndexRange={[5, 0]}>
          {/* The section's scroll animation sets --pins. */}
          <div className="opacity-[var(--pins,0)]">
            <MapPinLabel pin={pin} />
          </div>
        </Html>
      ))}
    </group>
  );
}

export default BloomScene;
