import { act, render, renderHook, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetLowEndCache } from '@/hooks/useIsLowEnd';

/* PreloaderContext keeps a module-level "done" flag, so load a fresh copy per test. */
async function loadContext() {
  vi.resetModules();
  return import('@/components/preloader/PreloaderContext');
}

describe('PreloaderContext', () => {
  it('fires usePreloaderDone once, when the preloader finishes, plus the window event', async () => {
    const { PreloaderProvider, usePreloaderControl, usePreloaderDone } = await loadContext();
    const onDone = vi.fn();
    const onEvent = vi.fn();
    window.addEventListener('preloader:done', onEvent);

    let markDone = () => {};
    function Probe() {
      const control = usePreloaderControl();
      useEffect(() => {
        markDone = control.markDone;
      });
      usePreloaderDone(onDone);
      return null;
    }

    render(
      <PreloaderProvider>
        <Probe />
      </PreloaderProvider>,
    );
    expect(onDone).not.toHaveBeenCalled();

    act(() => markDone());
    act(() => markDone()); // idempotent
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onEvent).toHaveBeenCalledTimes(1);
    window.removeEventListener('preloader:done', onEvent);
  });

  it('calls back immediately when there is no preloader (outside the provider)', async () => {
    const { usePreloaderDone } = await loadContext();
    const onDone = vi.fn();
    renderHook(() => usePreloaderDone(onDone));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe('useAssetProgress', () => {
  beforeEach(() => resetLowEndCache());
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('reaches 1 when there is no hero image and no hero WebGL', async () => {
    const { useAssetProgress } = await import('@/components/preloader/useAssetProgress');
    const { result } = renderHook(() => useAssetProgress());
    await waitFor(() => expect(result.current).toBe(1));
  });

  it('weights the hero image at 0.5 and waits for it to decode', async () => {
    let decoded = () => {};
    const img = document.createElement('img');
    img.setAttribute('data-hero-first', '');
    img.decode = () => new Promise<void>((resolve) => (decoded = resolve));
    document.body.append(img);

    const { useAssetProgress } = await import('@/components/preloader/useAssetProgress');
    const { result } = renderHook(() => useAssetProgress());
    // Fonts (0.25) and the absent WebGL scene (0.25) resolve; the image has not decoded yet.
    await waitFor(() => expect(result.current).toBe(0.5));
    await act(async () => decoded());
    await waitFor(() => expect(result.current).toBe(1));
  });

  it('waits for hero:gl-ready when the hero has a WebGL scene (capable device)', async () => {
    const marker = document.createElement('div');
    marker.setAttribute('data-hero-gl', '');
    document.body.append(marker);
    const lowEnd = await import('@/hooks/useIsLowEnd');
    vi.spyOn(lowEnd, 'detectLowEnd').mockReturnValue(false);

    const { useAssetProgress } = await import('@/components/preloader/useAssetProgress');
    const { result } = renderHook(() => useAssetProgress());
    await waitFor(() => expect(result.current).toBe(0.75));
    act(() => {
      window.dispatchEvent(new Event('hero:gl-ready'));
    });
    await waitFor(() => expect(result.current).toBe(1));
  });

  it('does nothing while disabled', async () => {
    const { useAssetProgress } = await import('@/components/preloader/useAssetProgress');
    const { result } = renderHook(() => useAssetProgress(false));
    await new Promise((r) => setTimeout(r, 20));
    expect(result.current).toBe(0);
  });
});
