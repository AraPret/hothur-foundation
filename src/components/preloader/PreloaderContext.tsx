'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { PRELOADER_DONE_EVENT } from './constants';

export { PRELOADER_DONE_EVENT, PRELOADER_SEEN_KEY } from './constants';

interface PreloaderState {
  /** True once the overlay has gone and the page underneath is revealed. */
  isDone: boolean;
  /** Called by <Preloader> when it finishes. */
  markDone: () => void;
}

/*
 * Outside a <PreloaderProvider> (e.g. the dev routes) there is no preloader, so everything is
 * "done" from the start.
 */
const PreloaderContext = createContext<PreloaderState>({ isDone: true, markDone: () => {} });

let doneOnce = false;

/** For non-React code: has the preloader finished in this page load? */
export function isPreloaderDone(): boolean {
  return doneOnce;
}

export function PreloaderProvider({ children }: { children: ReactNode }) {
  const [isDone, setIsDone] = useState(doneOnce);

  const markDone = useCallback(() => {
    if (doneOnce) return;
    doneOnce = true;
    setIsDone(true);
    window.dispatchEvent(new CustomEvent(PRELOADER_DONE_EVENT));
  }, []);

  const value = useMemo(() => ({ isDone, markDone }), [isDone, markDone]);
  return <PreloaderContext.Provider value={value}>{children}</PreloaderContext.Provider>;
}

/** Whether the preloader has finished. */
export function usePreloader(): Pick<PreloaderState, 'isDone'> {
  return { isDone: useContext(PreloaderContext).isDone };
}

/** Internal: lets <Preloader> report that it has finished. */
export function usePreloaderControl(): PreloaderState {
  return useContext(PreloaderContext);
}

/**
 * Runs `callback` once, exactly when the preloader's reveal finishes — or straight away if it has
 * already finished (repeat visit, client-side navigation, no preloader on this route).
 * Used by the hero to start its headline animation as the mask completes.
 */
export function usePreloaderDone(callback: () => void): void {
  const { isDone } = useContext(PreloaderContext);
  const callbackRef = useRef(callback);
  const firedRef = useRef(false);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (isDone && !firedRef.current) {
      firedRef.current = true;
      callbackRef.current();
    }
  }, [isDone]);
}
