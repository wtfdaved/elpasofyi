/**
 * Pages that change with the day (Today, Sports, This Weekend) are built once
 * a night, so a tab left open past midnight, or a visit before the nightly
 * rebuild goes live, used to show yesterday. Now each such page is built for
 * the build day and the next two El Paso days, and the browser picks the day
 * it is in El Paso when the page is read (and again at midnight on a page
 * left open). Search engines and the first paint get the build day, as before.
 * Days that would show the same thing share one copy.
 */

/** How many El Paso days each page is built for, the build day included. */
export const DAYS_AHEAD = 3;

export const addDay = (iso: string, n: number): string => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** A moment inside an El Paso day (around midday), for helpers that take a Date. */
export const dayMoment = (iso: string): Date => new Date(`${iso}T19:00:00Z`);

/** The build day and the days after it that a page is built for. */
export function servedDays(buildDay: string, count = DAYS_AHEAD): string[] {
  return Array.from({ length: count }, (_, i) => addDay(buildDay, i));
}

/**
 * Groups the served days by what they would show: `sig` is a short summary of
 * a day's content, and days with the same summary share one copy.
 * Returns which copy each day uses and the copies' keys, in day order.
 */
export function groupDays(days: string[], sig: (day: string) => string): { byDay: Record<string, string>; keys: { key: string; day: string }[] } {
  const byDay: Record<string, string> = {};
  const keys: { key: string; day: string }[] = [];
  const seen = new Map<string, string>();
  for (const day of days) {
    const s = sig(day);
    let key = seen.get(s);
    if (!key) {
      key = `v${keys.length}`;
      seen.set(s, key);
      keys.push({ key, day });
    }
    byDay[day] = key;
  }
  return { byDay, keys };
}

/**
 * Which copy to show. `today` is the El Paso day in the browser (null before
 * the page has loaded: then the build day). A day before the build day (a
 * wrong clock) shows the build day; a day past the last one built shows the
 * last one and says the page may be out of date.
 */
export function pickDay(today: string | null, byDay: Record<string, string>, buildDay: string): { key: string; stale: boolean } {
  const days = Object.keys(byDay).sort();
  const last = days[days.length - 1];
  if (!today || today <= buildDay) return { key: byDay[buildDay], stale: false };
  if (byDay[today]) return { key: byDay[today], stale: false };
  return { key: byDay[last], stale: today > last };
}
