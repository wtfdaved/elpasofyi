'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { CHECK_EVERY_MS, LiveSource, type LiveSnap, type LiveStatus } from './live-source';
import { MAX_AGE } from './freshness';

export type { LiveStatus };

/** How often each live address is asked again while a page stays open, matched to how long the edge keeps it. */
const REFRESH_MS: Record<string, number> = {
  '/api/weather': 10 * 60 * 1000,
  '/api/weather/full': 10 * 60 * 1000,
  '/api/border': 5 * 60 * 1000,
  '/api/border/full': 5 * 60 * 1000,
};

const fullReport = (j: unknown) => {
  const r = j as { ok?: boolean; report?: { fetchedAt?: string } } | null;
  return r?.ok && r.report ? r.report : null;
};
const wholeBody = (j: unknown) => {
  const r = j as { ok?: boolean; fetchedAt?: string } | null;
  return r?.ok ? r : null;
};

// One source per address, shared by every card on the page.
const sources = new Map<string, LiveSource<{ fetchedAt?: string }>>();

function sourceFor<T extends { fetchedAt?: string }>(url: string, maxAgeMs: number): LiveSource<T> {
  let s = sources.get(url);
  if (!s) {
    s = new LiveSource(url, {
      maxAgeMs,
      refreshMs: Math.min(REFRESH_MS[url] ?? 5 * 60 * 1000, maxAgeMs),
      pick: url.endsWith('/full') ? fullReport : wholeBody,
    });
    sources.set(url, s);
  }
  return s as unknown as LiveSource<T>;
}

// One timer and one tab listener for the whole page.
let started = false;
function startWatching() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const each = (returning: boolean) => {
    if (document.visibilityState !== 'visible') return;
    for (const s of sources.values()) if (s.listening()) s.check(returning);
  };
  document.addEventListener('visibilitychange', () => each(true));
  setInterval(() => each(false), CHECK_EVERY_MS);
}

const NOTHING: LiveSnap<never> = { report: null, status: 'checking' };

function useSource<T extends { fetchedAt?: string }>(url: string, maxAgeMs: number, initial: T | null): LiveSnap<T> {
  const source = sourceFor<T>(url, maxAgeMs);
  const snap = useSyncExternalStore(
    (fn) => source.subscribe(fn),
    () => source.get(),
    // The server HTML and the first render show nothing, so numbers baked into the page hours ago never flash up.
    () => NOTHING,
  );
  useEffect(() => {
    startWatching();
    source.offer(initial);
    source.check();
  }, [source, initial]);
  return snap;
}

/**
 * A full live report (/api/weather/full, /api/border/full) for a page that was
 * built with a copy of it. The built-in copy shows only while it is still
 * fresh, a newer report from our API replaces it, nothing older ever does, a
 * report is hidden once it ages out, and an open page checks again on its own
 * and when the reader comes back to the tab. `failed` means nothing fresh
 * could load, so the page shows a message instead of old numbers.
 */
export function useLiveReport<T extends { fetchedAt?: string }>(
  url: string,
  initial: T | null,
  maxAgeMs: number,
): { report: T | null; status: LiveStatus } {
  return useSource<T>(url, maxAgeMs, initial);
}

/** The small live answers (/api/weather, /api/border) behind the header chip, the homepage strip and the Today cards. Same rules. */
export function useLiveBody<T extends { fetchedAt?: string }>(url: '/api/weather' | '/api/border'): { report: T | null; status: LiveStatus } {
  return useSource<T>(url, url === '/api/weather' ? MAX_AGE.weather : MAX_AGE.border, null);
}
