'use client';

import type { ReactNode } from 'react';
import { useElPasoDay } from '../lib/useElPasoDay';
import { pickDay } from '../lib/day-variants';

/**
 * Shows the copy of a part of a page built for the El Paso day it is now, so
 * a tab left open past midnight moves on to the new day by itself. The server
 * HTML and the first render show the build day. See app/lib/day-variants.ts.
 */
export default function ByDay({
  buildDay,
  byDay,
  variants,
  staleNote = false,
}: {
  buildDay: string;
  byDay: Record<string, string>;
  variants: Record<string, ReactNode>;
  /** Say so when the page is older than the days it was built for. */
  staleNote?: boolean;
}) {
  const today = useElPasoDay();
  const { key, stale } = pickDay(today, byDay, buildDay);
  return (
    <>
      {stale && staleNote && (
        <p role="status" className="container-custom mt-4 rounded-xl border border-sun/30 bg-sun/5 px-4 py-3 text-sm text-ink-soft">
          This page may be out of date. Reload it for today&rsquo;s picks.
        </p>
      )}
      {variants[key]}
    </>
  );
}
