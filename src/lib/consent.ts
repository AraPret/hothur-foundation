'use client';

import { useSyncExternalStore } from 'react';

/** Cookie choice. Non-essential cookies may only be set when this is 'all'. */
export type CookieConsent = 'essential' | 'all';

export const CONSENT_KEY = 'hothur:cookie-consent';

let memory: CookieConsent | null = null; // used when storage is blocked
const listeners = new Set<() => void>();

export function getConsent(): CookieConsent | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    return stored === 'essential' || stored === 'all' ? stored : memory;
  } catch {
    return memory;
  }
}

export function setConsent(value: CookieConsent): void {
  memory = value;
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked: the choice lasts for this page load.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** null = not chosen yet · undefined = not known yet (server and hydration). */
export function useConsent(): CookieConsent | null | undefined {
  return useSyncExternalStore<CookieConsent | null | undefined>(
    subscribe,
    getConsent,
    () => undefined,
  );
}
