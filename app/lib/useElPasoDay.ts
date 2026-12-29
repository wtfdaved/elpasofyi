'use client';

import { useEffect, useState } from 'react';

/** Today's date in El Paso, YYYY-MM-DD. */
export function elPasoToday(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
}

/**
 * Today's El Paso date in the browser, kept current: set after the page loads,
 * checked again when the reader comes back to the tab, and at El Paso midnight.
 * Null until the page has loaded, so the server HTML and first render match.
 */
export function useElPasoDay(): string | null {
  const [day, setDay] = useState<string | null>(null);
  useEffect(() => {
    const check = () => setDay(elPasoToday());
    check();
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', check);
    // A light tick catches midnight on a page left open; it only sets state when the day changes.
    const tick = window.setInterval(check, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', check);
      window.clearInterval(tick);
    };
  }, []);
  return day;
}
