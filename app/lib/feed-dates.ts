/**
 * Dates for the RSS feed. El Paso is on America/Denver time: UTC-7 in winter
 * (MST) and UTC-6 in summer (MDT), so the offset is worked out for each date
 * instead of being fixed.
 */

/** The UTC offset in minutes (e.g. -420 for MST) that America/Denver uses at this moment. */
export function denverOffsetMinutes(at: Date): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName')?.value ?? 'GMT-7';
  const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
  if (!m) return -420;
  const mins = Number(m[2]) * 60 + Number(m[3] ?? 0);
  return m[1] === '-' ? -mins : mins;
}

/** Noon El Paso time on an ISO date (YYYY-MM-DD), with that day's own offset. */
export function elPasoNoon(isoDate: string): Date {
  // Noon is far from the 2 AM clock changes, so a first guess at MST and one
  // correction always lands on the right offset.
  const guess = new Date(`${isoDate}T12:00:00-07:00`);
  const offset = denverOffsetMinutes(guess);
  return new Date(Date.parse(`${isoDate}T12:00:00Z`) - offset * 60_000);
}

export interface FeedPost {
  slug: string;
  date: string;
  updated?: string;
}

const earlier = (a: Date, b: Date) => (a.getTime() <= b.getTime() ? a : b);

/** When a post went live: its known time, else noon El Paso time on its date, never later than `now`. */
export function postPublished(post: FeedPost, times: Record<string, string>, now: Date): Date {
  const known = times[post.slug];
  if (known) {
    const t = new Date(known);
    if (!Number.isNaN(t.getTime())) return t;
  }
  return earlier(elPasoNoon(post.date), now);
}

/** The feed's last-updated time: the latest publish or update across every post, never later than `now`. */
export function feedLastUpdated(posts: FeedPost[], times: Record<string, string>, now: Date): Date {
  let latest = new Date(0);
  for (const p of posts) {
    const stamps = [postPublished(p, times, now)];
    if (p.updated) stamps.push(earlier(elPasoNoon(p.updated), now));
    for (const s of stamps) if (s.getTime() > latest.getTime()) latest = s;
  }
  return earlier(latest, now);
}
