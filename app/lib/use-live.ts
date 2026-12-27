'use client';

import { useEffect, useState } from 'react';

/**
 * Starts from the report the page was built with, then swaps in a fresh one
 * from our own API. On Vercel the page already has a fresh report; on the
 * Cloudflare build the page is a ready-made file, so this is what keeps the
 * numbers current. A failed fetch leaves the report the page came with.
 */
export function useLiveReport<T>(url: string, initial: T | null): T | null {
  const [report, setReport] = useState<T | null>(initial);
  useEffect(() => {
    let done = false;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { ok?: boolean; report?: T } | null) => {
        if (!done && j?.ok && j.report) setReport(j.report);
      })
      .catch(() => {});
    return () => {
      done = true;
    };
  }, [url]);
  return report;
}
