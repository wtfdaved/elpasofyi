import type { UpcomingEvent } from '../content/events';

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

export { addDays };
