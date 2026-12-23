'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  LinearFilter,
  SRGBColorSpace,
  TextureLoader,
  type ShaderMaterial,
  type Texture,
} from 'three';

import { useIsTouch } from '@/hooks/useIsTouch';
import { gsap } from '@/lib/gsap';

import { SLIDE_MS, TRANSITION_S, type HeroFrame } from './constants';
import { createUniforms, fragment, vertex, type PetalUniforms } from './shaders/petalDissolve';

// Kept small: every bit of zoom enlarges (and softens) the photo. 1.03 still covers the parallax.
const ZOOM_FROM = 1.03;
const ZOOM_TO = 1.06;

export interface HeroSceneProps {
  /** Resolves a slide's image URL. Called in the browser only. */
  urlFor: (index: number) => string;
  count: number;
  index: number;
  frame: RefObject<HeroFrame>;
  /** The first photo is on screen. */
  onReady: () => void;
  /** The first photo could not be loaded. */
  onError: () => void;
}

/** Ken Burns zoom for a slide that has been on screen for `age` seconds. */
const zoomAt = (age: number) =>
  ZOOM_FROM + (ZOOM_TO - ZOOM_FROM) * Math.min(1, age / (SLIDE_MS / 1000 + TRANSITION_S));

/** Ken Burns and the smoothed pointer. */
function advance(
  u: PetalUniforms,
  dt: number,
  age: { a: number; b: number },
  pointer: { x: number; y: number },
) {
  u.uZoomA.value = zoomAt(age.a);
  u.uZoomB.value = zoomAt(age.b);
  const ease = 1 - Math.exp(-4 * dt);
  u.uMouse.value.x += (pointer.x - u.uMouse.value.x) * ease;
  u.uMouse.value.y += (pointer.y - u.uMouse.value.y) * ease;
}

function advanceScreen(
  u: PetalUniforms,
  size: { width: number; height: number },
  time: number,
  darken: number,
) {
  u.uResolution.value.set(size.width, size.height);
  u.uTime.value = time;
  u.uDarken.value = darken;
}

function imageSize(texture: Texture): [number, number] {
  const image = texture.image as { width: number; height: number };
  return [image.width, image.height];
}

/** Pointer position (-1..1) from the mouse, or from the gyroscope where no permission is needed. */
function usePointerTarget() {
  const target = useRef({ x: 0, y: 0 });
  const touch = useIsTouch();

  useEffect(() => {
    const set = (x: number, y: number) => {
      target.current = { x: gsap.utils.clamp(-1, 1, x), y: gsap.utils.clamp(-1, 1, y) };
    };
    if (touch) {
      const Orientation = window.DeviceOrientationEvent as
        (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> }) | undefined;
      // iOS only grants this after a tap on a prompt, which we don't force: no parallax there.
      if (!Orientation || Orientation.requestPermission) return;
      const onTilt = (event: DeviceOrientationEvent) => {
        if (event.gamma === null || event.beta === null) return;
        set(event.gamma / 30, (event.beta - 45) / 30);
      };
      window.addEventListener('deviceorientation', onTilt);
      return () => window.removeEventListener('deviceorientation', onTilt);
    }
    const onMove = (event: PointerEvent) =>
      set(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2,
      );
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [touch]);

  return target;
}

/** The hero's full-screen plane. Rendered inside SlideTransitionCanvas. */
export function HeroScene({ urlFor, count, index, frame, onReady, onError }: HeroSceneProps) {
  const gl = useThree((state) => state.gl);
  const material = useRef<ShaderMaterial>(null);
  const [uniforms] = useState(createUniforms);
  const [visible, setVisible] = useState(false);
  const pointer = usePointerTarget();

  const textures = useRef(new Map<number, Promise<Texture>>());
  const current = useRef<number | null>(null); // the slide in texture A
  const tween = useRef<gsap.core.Tween | null>(null);
  const age = useRef({ a: 0, b: 0 });
  const firstFrame = useRef(false);

  useEffect(() => {
    const cache = textures.current;
    const live = () => material.current?.uniforms as unknown as PetalUniforms | undefined;
    const wrap = (i: number) => (i + count) % count;

    const load = (i: number): Promise<Texture> => {
      const cached = cache.get(i);
      if (cached) return cached;
      const promise = new TextureLoader().loadAsync(urlFor(i)).then(async (texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.generateMipmaps = false;
        texture.minFilter = LinearFilter;
        // Decode off the main thread and upload now, so the transition itself never hitches.
        await (texture.image as HTMLImageElement).decode?.().catch(() => undefined);
        gl.initTexture(texture);
        return texture;
      });
      cache.set(i, promise);
      promise.catch(() => cache.delete(i)); // allow a retry
      return promise;
    };

    /** Texture B has taken over: make it A. */
    const settle = () => {
      const u = live();
      if (!u) return;
      u.uTexA.value = u.uTexB.value;
      u.uImageResA.value.copy(u.uImageResB.value);
      u.uProgress.value = 0;
      age.current.a = age.current.b;
      current.current = index;
      // Keep this slide and its neighbours; free the rest of the GPU memory.
      const keep = new Set([index, wrap(index + 1), wrap(index - 1)]);
      for (const [i, promise] of cache) {
        if (keep.has(i)) continue;
        cache.delete(i);
        promise.then((texture) => texture.dispose()).catch(() => undefined);
      }
    };

    let cancelled = false;
    load(index)
      .then((texture) => {
        const u = live();
        if (cancelled || !u) return;
        if (current.current === null) {
          u.uTexA.value = u.uTexB.value = texture;
          u.uImageResA.value.set(...imageSize(texture));
          u.uImageResB.value.set(...imageSize(texture));
          current.current = index;
          firstFrame.current = true;
          setVisible(true);
        } else if (current.current !== index) {
          u.uTexB.value = texture;
          u.uImageResB.value.set(...imageSize(texture));
          age.current.b = 0;
          tween.current = gsap.fromTo(
            u.uProgress,
            { value: 0 },
            {
              value: 1,
              duration: TRANSITION_S,
              ease: 'expo.inOut',
              onComplete: () => {
                tween.current = null;
                settle();
              },
            },
          );
        }
        load(wrap(index + 1)).catch(() => undefined);
        load(wrap(index - 1)).catch(() => undefined);
      })
      .catch(() => {
        // A later slide that fails simply keeps the current photo.
        if (!cancelled && current.current === null) onError();
      });

    return () => {
      cancelled = true;
      // Interrupted mid-transition: finish it at once, so the next one starts from there.
      if (tween.current) {
        tween.current.kill();
        tween.current = null;
        settle();
      }
    };
  }, [count, gl, index, onError, urlFor]);

  useEffect(() => {
    const cache = textures.current;
    return () => {
      for (const promise of cache.values()) {
        promise.then((texture) => texture.dispose()).catch(() => undefined);
      }
      cache.clear();
    };
  }, []);

  useFrame(({ size, clock }, delta) => {
    const u = material.current?.uniforms as unknown as PetalUniforms | undefined;
    if (!u) return;
    // After a pause (tab hidden, off-screen) delta can be seconds long.
    const dt = Math.min(delta, 0.1);
    age.current.a += dt;
    age.current.b += dt;
    advance(u, dt, age.current, pointer.current);
    advanceScreen(u, size, clock.elapsedTime, frame.current.darken);

    if (firstFrame.current && visible) {
      firstFrame.current = false;
      // This runs just before the draw that compiles the shader; report once that is done.
      requestAnimationFrame(onReady);
    }
  });

  return (
    <mesh frustumCulled={false} visible={visible}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default HeroScene;
