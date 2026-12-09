import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { detectLowEnd, resetLowEndCache, useIsLowEnd } from '@/hooks/useIsLowEnd';
import { prefersReducedMotion, useReducedMotion } from '@/hooks/useReducedMotion';

/* ------------------------------------------------------------------------------------------------
 * matchMedia mock with change events
 * ----------------------------------------------------------------------------------------------*/
function mockMatchMedia(initial: Record<string, boolean>) {
  const state = { ...initial };
  const listeners = new Map<string, Set<() => void>>();
  window.matchMedia = vi.fn((query: string) => ({
    get matches() {
      return state[query] ?? false;
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, cb: () => void) => {
      if (!listeners.has(query)) listeners.set(query, new Set());
      listeners.get(query)!.add(cb);
    },
    removeEventListener: (_: string, cb: () => void) => listeners.get(query)?.delete(cb),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;

  return {
    set(query: string, matches: boolean) {
      state[query] = matches;
      listeners.get(query)?.forEach((cb) => cb());
    },
    listenerCount: (query: string) => listeners.get(query)?.size ?? 0,
  };
}

const REDUCE = '(prefers-reduced-motion: reduce)';

describe('useReducedMotion', () => {
  it('reads the current preference', () => {
    mockMatchMedia({ [REDUCE]: true });
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
    expect(prefersReducedMotion()).toBe(true);
  });

  it('updates live when the OS setting changes, and unsubscribes on unmount', () => {
    const media = mockMatchMedia({ [REDUCE]: false });
    const { result, unmount } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);

    act(() => media.set(REDUCE, true));
    expect(result.current).toBe(true);

    act(() => media.set(REDUCE, false));
    expect(result.current).toBe(false);

    expect(media.listenerCount(REDUCE)).toBe(1);
    unmount();
    expect(media.listenerCount(REDUCE)).toBe(0);
  });
});

/* ------------------------------------------------------------------------------------------------
 * useIsLowEnd: navigator + WebGL2 mocks
 * ----------------------------------------------------------------------------------------------*/
interface NavHints {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

function mockNavigator(hints: NavHints) {
  for (const [key, value] of Object.entries({
    hardwareConcurrency: undefined,
    deviceMemory: undefined,
    connection: undefined,
    ...hints,
  })) {
    Object.defineProperty(navigator, key, { value, configurable: true });
  }
}

function mockWebGL2(available: boolean) {
  const loseContext = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) =>
    available && type === 'webgl2'
      ? { getExtension: () => ({ loseContext }) }
      : null) as unknown as typeof HTMLCanvasElement.prototype.getContext);
  return { loseContext };
}

const CAPABLE: NavHints = {
  hardwareConcurrency: 8,
  deviceMemory: 8,
  connection: { saveData: false, effectiveType: '4g' },
};

describe('useIsLowEnd / detectLowEnd', () => {
  beforeEach(() => resetLowEndCache());
  afterEach(() => vi.restoreAllMocks());

  it('is false on a capable device, and releases the WebGL probe context', () => {
    mockNavigator(CAPABLE);
    const { loseContext } = mockWebGL2(true);
    const { result } = renderHook(() => useIsLowEnd());
    expect(result.current).toBe(false);
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it.each<[string, NavHints, boolean]>([
    ['no WebGL2', CAPABLE, false],
    ['fewer than 4 cores', { ...CAPABLE, hardwareConcurrency: 2 }, true],
    ['under 4 GB of memory', { ...CAPABLE, deviceMemory: 2 }, true],
    ['Data Saver on', { ...CAPABLE, connection: { saveData: true, effectiveType: '4g' } }, true],
    ['a 3g connection', { ...CAPABLE, connection: { effectiveType: '3g' } }, true],
    ['a 2g connection', { ...CAPABLE, connection: { effectiveType: '2g' } }, true],
  ])('is true with %s', (_, hints, webgl2) => {
    mockNavigator(hints);
    mockWebGL2(webgl2);
    expect(detectLowEnd()).toBe(true);
  });

  it('ignores hints the browser does not expose (Safari, Firefox)', () => {
    mockNavigator({ hardwareConcurrency: 8 });
    mockWebGL2(true);
    expect(detectLowEnd()).toBe(false);
  });

  it('caches the result for the session', () => {
    mockNavigator(CAPABLE);
    mockWebGL2(true);
    expect(detectLowEnd()).toBe(false);

    mockNavigator({ ...CAPABLE, hardwareConcurrency: 1 });
    expect(detectLowEnd()).toBe(false); // still cached
    resetLowEndCache();
    expect(detectLowEnd()).toBe(true);
  });
});
