'use client';

import { useSyncExternalStore } from 'react';

/*
 * "The visitor is here": true from their first move, tap, key press or scroll. Heavy extras (3D)
 * wait for it, so they never compete with loading the page. One set of listeners for everyone.
 */
const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const;

let intent = false;
const listeners = new Set<() => void>();

function onIntent() {
  intent = true;
  for (const event of EVENTS) window.removeEventListener(event, onIntent);
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  for (const event of EVENTS) window.addEventListener(event, onIntent, { passive: true });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useIntent(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => intent,
    () => false,
  );
}
