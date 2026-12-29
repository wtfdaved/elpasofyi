/**
 * How old a live report may be before a page stops showing it. The pages on
 * the Cloudflare build are made once a day, so the numbers baked into them can
 * be hours old; this is what keeps an old copy off the screen when the fresh
 * one cannot load.
 */
export const MAX_AGE = {
  /** The NWS updates its forecast a few times a day. */
  weather: 2 * 60 * 60 * 1000,
  /** CBP updates about every hour; we check every 5 minutes. */
  border: 30 * 60 * 1000,
};

/** How far ahead of this clock a report's time may be before it counts as wrong. */
export const FUTURE_SKEW_MS = 5 * 60 * 1000;

/** True when `fetchedAt` is missing, unreadable, older than `maxMs` or more than five minutes in the future. */
export function tooOld(fetchedAt: string | undefined, maxMs: number, now: number = Date.now()): boolean {
  if (!fetchedAt) return true;
  const t = new Date(fetchedAt).getTime();
  if (!Number.isFinite(t)) return true;
  if (t - now > FUTURE_SKEW_MS) return true;
  return now - t > maxMs;
}
