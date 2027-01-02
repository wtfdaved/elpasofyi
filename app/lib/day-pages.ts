/**
 * What the day-by-day pages show on one El Paso day, kept apart from the
 * pages so the tests can check any date. See app/lib/day-variants.ts.
 */
import { upcomingEvents } from '../content/events';
import { NEWS } from '../content/news';
import { HOME_DATES, upcomingHomeDates } from '../content/sports';
import { addDays, overlaps, sortPicks, weekendWindow } from './weekend';
import { dayMoment } from './day-variants';
import { occurrencesBetween, oneOffs } from './dated';

/** What the page shows on one El Paso day. */
export function weekendFor(day: string) {
  const now = dayMoment(day);
  const { fri, sun, today } = weekendWindow(now);
  const from = today > fri ? today : fri;
  const all = upcomingEvents(now);
  const weekend = all.filter((e) => overlaps(e, from, sun));
  const ahead = all.filter((e) => !overlaps(e, from, sun) && e.date.start <= addDays(sun, 14));
  const { weekendPicks, morePicks } = sortPicks(NEWS, { today, from, sun });
  // Concerts, games, classes and the rest, day by day (content/dated-events.ts).
  const dated = occurrencesBetween(from, sun);
  return { fri, sun, today, from, weekend, ahead, weekendPicks, morePicks, dated };
}

/** The Today page's events: on today, and coming up in the next 7 days. */
export function todayEvents(day: string) {
  const events = upcomingEvents(dayMoment(day));
  return {
    onToday: events.filter((e) => e.happeningNow || e.daysAway === 0),
    soon: events.filter((e) => !e.happeningNow && e.daysAway > 0 && e.daysAway <= 7),
    datedToday: occurrencesBetween(day, day),
    datedSoon: oneOffs(occurrencesBetween(addDays(day, 1), addDays(day, 7))),
  };
}

/** The Sports page's next home dates. */
export const homeDatesFor = (day: string) => upcomingHomeDates(day, HOME_DATES).slice(0, 14);
