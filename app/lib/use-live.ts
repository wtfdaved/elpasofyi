'use client';

import { useEffect, useState } from 'react';
import { tooOld } from './freshness';

/** ready: numbers on screen are current. checking: waiting for fresh ones. failed: none to show. */
export type LiveStatus = 'ready' | 'checking' | 'failed';

// Two parts of one page asking for the same address share one call.
const pending = new Map<string, Promise<unknown>>();

function getOnce(url: string): Promise<unknown> {
  let p = pending.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    pending.set(url, p);
    setTimeout(() => pending.delete(url), 60_000);
  }
  return p;
}

/**
 * Starts with nothing on screen ("checking"), so neither the server HTML nor
 * the first render can show numbers baked into the page hours ago. After the
 * page loads it shows the built-in report only if it is still fresh, then
 * swaps in a fresh one from our own API. On the Cloudflare build the page is
 * a ready-made file, so this is what keeps the numbers current.
 *
 * A report is only shown while its own `fetchedAt` is within `maxAgeMs` (and
 * not in the future): one from the API is checked the same way as the one the
 * page was built with, a fallback is checked again when the API answers, and
 * when the reader comes back to the tab after the shown report has aged out,
 * it asks again. If nothing fresh loads the status is `failed`, so the page
 * shows a message instead of old numbers.
 */
export function useLiveReport<T extends { fetchedAt?: string }>(
  url: string,
  initial: T | null,
  maxAgeMs: number,
): { report: T | null; status: LiveStatus } {
  const [state, setState] = useState<{ report: T | null; status: LiveStatus }>({ report: null, status: 'checking' });
  const [round, setRound] = useState(0);
  useEffect(() => {
    let done = false;
    const keep = initial && !tooOld(initial.fetchedAt, maxAgeMs) ? initial : null;
    setState(keep ? { report: keep, status: 'ready' } : { report: null, status: 'checking' });
    getOnce(url).then((j) => {
      if (done) return;
      const res = j as { ok?: boolean; report?: T } | null;
      const fresh = res?.ok && res.report && !tooOld(res.report.fetchedAt, maxAgeMs) ? res.report : undefined;
      const fallback = keep && !tooOld(keep.fetchedAt, maxAgeMs) ? keep : null;
      if (fresh) setState({ report: fresh, status: 'ready' });
      else setState(fallback ? { report: fallback, status: 'ready' } : { report: null, status: 'failed' });
    });
    return () => {
      done = true;
    };
  }, [url, initial, maxAgeMs, round]);

  // A page left open: when the reader comes back and the shown numbers have aged out, check again.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      setState((cur) => {
        if (cur.report && tooOld(cur.report.fetchedAt, maxAgeMs)) {
          pending.delete(url);
          setRound((r) => r + 1);
          return { report: null, status: 'checking' };
        }
        return cur;
      });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [url, maxAgeMs]);

  return state;
}
