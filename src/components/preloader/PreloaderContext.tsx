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

export { PRELOADER_DONE_EVENT } from './constants';

interface PreloaderState {
  /** True once the overlay has gone and the page underneath is revealed. */
  isDone: boolean;
  /** Called by <Preloader> when it finishes. */
  markDone: () => void;
  /** While true the page under the overlay is inert and aria-busy (see <PreloaderShield>). */
  locked: boolean;
  setLocked: (locked: boolean) => void;
}

/*
 * Outside a <PreloaderProvider> (e.g. the dev routes) there is no preloader, so everything is
 * "done" from the start.
 */
const PreloaderContext = createContext<PreloaderState>({
  isDone: true,
  markDone: () => {},
  locked: false,
  setLocked: () => {},
});

let doneOnce = false;

/** For non-React code: has the preloader finished in this page load? */
export function isPreloaderDone(): boolean {
  return doneOnce;
}

export function PreloaderProvider({ children }: { children: ReactNode }) {
  const [isDone, setIsDone] = useState(doneOnce);
  // Starts false on the server and on hydration (so the HTML matches, and the page stays usable
  // without JS); <Preloader> locks it once it takes over.
  const [locked, setLocked] = useState(false);

  const markDone = useCallback(() => {
    if (doneOnce) return;
    doneOnce = true;
    setIsDone(true);
    window.dispatchEvent(new CustomEvent(PRELOADER_DONE_EVENT));
  }, []);

  const value = useMemo(
    () => ({ isDone, markDone, locked, setLocked }),
    [isDone, markDone, locked],
  );
  return <PreloaderContext.Provider value={value}>{children}</PreloaderContext.Provider>;
}

/**
 * Wraps the page under the overlay. While the preloader plays, the page is `inert` (keyboard focus
 * stays on "Skip intro") and `aria-busy`. React owns these attributes, so hydration never sees
 * HTML changed behind its back. `display: contents` keeps the layout as if the wrapper were not
 * there.
 */
export function PreloaderShield({ children }: { children: ReactNode }) {
  const { locked } = useContext(PreloaderContext);
  return (
    <div
      className="contents"
      data-preloader-shield=""
      inert={locked}
      aria-busy={locked || undefined}
    >
      {children}
    </div>
  );
}

/** Whether the preloader has finished, and whether it is covering the page right now. */
export function usePreloader(): Pick<PreloaderState, 'isDone' | 'locked'> {
  const { isDone, locked } = useContext(PreloaderContext);
  return { isDone, locked };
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
