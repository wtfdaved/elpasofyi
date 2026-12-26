import type { UpcomingEvent } from '../content/events';
import type { NewsPost } from '../content/news';

/** YYYY-MM-DD for a Date, in El Paso's own time zone. */
export const elPasoDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * This weekend's Friday and Sunday. Monday to Thursday it is the weekend
 * ahead; Friday to Sunday it is the one we are in.
 */
export function weekendWindow(now: Date = new Date()): { fri: string; sun: string; today: string } {
  const today = elPasoDay(now);
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay(); // 0 Sun ... 6 Sat
  const toFri = dow === 0 ? -2 : dow === 6 ? -1 : 5 - dow;
  const fri = addDays(today, toFri);
  return { fri, sun: addDays(fri, 2), today };
}

/** True when an event's dates overlap the window. */
export const overlaps = (e: UpcomingEvent, from: string, to: string) =>
  e.date.start <= to && (e.date.end ?? e.date.start) >= from;

export function prettyRange(fri: string, sun: string): string {
  const f = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
  const sameMonth = fri.slice(0, 7) === sun.slice(0, 7);
  return sameMonth
    ? `${f(fri, { month: 'long', day: 'numeric' })} to ${f(sun, { day: 'numeric' })}`
    : `${f(fri, { month: 'long', day: 'numeric' })} to ${f(sun, { month: 'long', day: 'numeric' })}`;
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/**
 * Sorts our event picks for the This Weekend page.
 *  - weekendPicks: posts whose event dates fall on this weekend. Posts that
 *    start this weekend come first, then the most focused (shortest span).
 *  - morePicks: posts for other dates still ahead (before or after the
 *    weekend), soonest first, then season and month guides, then recent posts
 *    with no dates set.
 * A post whose dates ended before today is left out of both.
 */
export function sortPicks(
  posts: NewsPost[],
  { today, from, sun }: { today: string; from: string; sun: string },
  limit = 6,
): { weekendPicks: NewsPost[]; morePicks: NewsPost[] } {
  const events = posts.filter((p) => p.category === 'Events');
  const live = events.filter((p) => !p.covers || (p.covers.end ?? p.covers.start) >= today);
  const end = (p: NewsPost) => p.covers!.end ?? p.covers!.start;

  const weekendPicks = live
    .filter((p) => p.covers && !p.covers.broad && p.covers.start <= sun && end(p) >= from)
    .sort((a, b) => {
      const aIn = a.covers!.start >= from ? 0 : 1;
      const bIn = b.covers!.start >= from ? 0 : 1;
      if (aIn !== bIn) return aIn - bIn;
      const span = daysBetween(a.covers!.start, end(a)) - daysBetween(b.covers!.start, end(b));
      return span || b.date.localeCompare(a.date);
    })
    .slice(0, limit);

  const onWeekend = new Set(weekendPicks.map((p) => p.slug));
  const later = live
    .filter((p) => p.covers && !p.covers.broad && !onWeekend.has(p.slug) && !(p.covers.start <= sun && end(p) >= from))
    .sort((a, b) => a.covers!.start.localeCompare(b.covers!.start) || b.date.localeCompare(a.date));
  const broad = live.filter((p) => p.covers?.broad).sort((a, b) => b.date.localeCompare(a.date));
  const weekAgo = addDays(today, -8);
  const undated = live.filter((p) => !p.covers && p.date >= weekAgo);
  const morePicks = [...later, ...broad, ...undated].slice(0, limit);

  return { weekendPicks, morePicks };
}

/**
 * Our dated event stories that have not ended yet, for the events page:
 * soonest first, with season and month guides after them.
 */
export function currentEventPosts(posts: NewsPost[], today: string, limit = 12): NewsPost[] {
  const live = posts.filter((p) => p.category === 'Events' && p.covers && (p.covers.end ?? p.covers.start) >= today);
  const dated = live
    .filter((p) => !p.covers!.broad)
    .sort((a, b) => a.covers!.start.localeCompare(b.covers!.start) || b.date.localeCompare(a.date));
  const broad = live.filter((p) => p.covers!.broad).sort((a, b) => b.date.localeCompare(a.date));
  return [...dated, ...broad].slice(0, limit);
}

export { addDays };
