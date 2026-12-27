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
 * Starts from the report the page was built with, then swaps in a fresh one
 * from our own API. On Vercel the page usually has a fresh report already; on
 * the Cloudflare build the page is a ready-made file, so this is what keeps the
 * numbers current.
 *
 * A report older than `maxAgeMs` is never kept on screen: while the fresh one
 * loads the status is `checking`, and if it does not load the status is
 * `failed` with no report, so the page shows a message instead of old numbers.
 */
export function useLiveReport<T extends { fetchedAt?: string }>(
  url: string,
  initial: T | null,
  maxAgeMs: number,
): { report: T | null; status: LiveStatus } {
  const [state, setState] = useState<{ report: T | null; status: LiveStatus }>({
    report: initial,
    status: initial ? 'ready' : 'failed',
  });
  useEffect(() => {
    let done = false;
    const keep = initial && !tooOld(initial.fetchedAt, maxAgeMs) ? initial : null;
    if (!keep) setState({ report: null, status: 'checking' });
    getOnce(url).then((j) => {
      if (done) return;
      const fresh = (j as { ok?: boolean; report?: T } | null)?.ok ? (j as { report?: T }).report : undefined;
      if (fresh) setState({ report: fresh, status: 'ready' });
      else setState(keep ? { report: keep, status: 'ready' } : { report: null, status: 'failed' });
    });
    return () => {
      done = true;
    };
  }, [url, initial, maxAgeMs]);
  return state;
}
