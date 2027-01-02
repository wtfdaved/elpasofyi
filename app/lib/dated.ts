/**
 * Turns the list in content/dated-events.ts into what each page needs: one
 * occurrence per day, grouped for the day lists, and in the same shape as the
 * yearly events for cards, calendar files and event data.
 */
import { DATED_EVENTS, type DatedEvent } from '../content/dated-events';
import type { CalendarEvent, UpcomingEvent } from '../content/events';
import type { PostEvent } from '../content/news';

/** One event on one day. */
export interface Occurrence {
  /** `<id>-<date>`: its ID in calendars and the name of its calendar file. */
  uid: string;
  day: string;
  event: DatedEvent;
}

/** "18:00" is "6 p.m.", "12:00" is "noon", "00:00" is "midnight". */
function clock(hhmm: string): { text: string; half: string } {
  const [h, m] = hhmm.split(':').map(Number);
  if (m === 0 && h === 12) return { text: 'noon', half: '' };
  if (m === 0 && h === 0) return { text: 'midnight', half: '' };
  const half = h < 12 ? 'a.m.' : 'p.m.';
  return { text: `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}`, half };
}

/** "6 to 10 p.m.", "Noon to 2 p.m.", "8:30 p.m. to midnight", "7 p.m." */
export function timeText(e: Pick<DatedEvent, 'start' | 'end' | 'time'>): string | undefined {
  if (e.time) return e.time;
  if (!e.start) return undefined;
  const a = clock(e.start);
  const b = e.end ? clock(e.end) : null;
  const full = (c: { text: string; half: string }) => [c.text, c.half].filter(Boolean).join(' ');
  const text = !b ? full(a) : a.half && a.half === b.half ? `${a.text} to ${full(b)}` : `${full(a)} to ${full(b)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Every event on every one of its days, in day and then time order. All-day entries come first. */
export const OCCURRENCES: Occurrence[] = DATED_EVENTS.flatMap((event) =>
  [event.on].flat().map((day) => ({ uid: `${event.id}-${day}`, day, event })),
).sort((a, b) => a.day.localeCompare(b.day) || (a.event.start ?? '').localeCompare(b.event.start ?? ''));

/** What is on from one day through another. */
export const occurrencesBetween = (from: string, to: string): Occurrence[] => OCCURRENCES.filter((o) => o.day >= from && o.day <= to);

/** Occurrences that are not weekly classes, for the long list and the subscribed calendar. */
export const oneOffs = (list: Occurrence[]): Occurrence[] => list.filter((o) => !o.event.weekly);

/** Cards for a weekend post, straight from the calendar: `events: postEvents('2027-01-02', '2027-01-03')`. */
export function postEvents(from: string, to: string): PostEvent[] {
  return occurrencesBetween(from, to).map(({ day, event: e }) => ({
    day,
    name: e.name,
    time: timeText(e),
    place: e.place,
    placeHref: e.placeHref,
    price: e.price,
    details: e.details,
    more: e.more,
    link: e.link,
    flag: e.flag,
  }));
}

/** One list per day, in order. */
export function byDay(list: Occurrence[]): { day: string; items: Occurrence[] }[] {
  const days = new Map<string, Occurrence[]>();
  for (const o of list) days.set(o.day, [...(days.get(o.day) ?? []), o]);
  return [...days.entries()].map(([day, items]) => ({ day, items }));
}

/** The Sunday that ends the week a day is in (weeks run Monday to Sunday). */
function weekEnd(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}

/** The Monday of the week that ends on a Sunday. */
function weekStart(sunday: string): string {
  const d = new Date(`${sunday}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 6);
  return d.toISOString().slice(0, 10);
}

/** One group per week, so the list on /events can open on this week and fold the rest. */
export function byWeek(list: Occurrence[]): { from: string; to: string; items: Occurrence[] }[] {
  const weeks = new Map<string, Occurrence[]>();
  for (const o of list) {
    const end = weekEnd(o.day);
    weeks.set(end, [...(weeks.get(end) ?? []), o]);
  }
  return [...weeks.entries()].map(([to, items]) => ({ from: weekStart(to), to, items }));
}

/** [label](link) and **bold** taken out, for calendar apps and event data. */
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');

/** An occurrence in the shape the calendar files, cards and event data use. */
export function asCalendarEvent({ uid, day, event: e }: Occurrence): CalendarEvent {
  return {
    slug: uid,
    uid,
    name: e.name,
    where: e.place ?? 'El Paso (venue not posted)',
    town: e.town,
    placeHref: e.placeHref,
    what: e.details ? plain(e.details) : e.name,
    next: {
      start: day,
      startTime: e.start,
      endTime: e.end,
      detail: [timeText(e), e.price].filter(Boolean).join(' \u00b7 ') || undefined,
    },
    source: e.link,
    tags: [],
  };
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

export const asUpcoming = (o: Occurrence, today: string): UpcomingEvent<CalendarEvent> => {
  const event = asCalendarEvent(o);
  const daysAway = daysBetween(today, o.day);
  return { event, date: event.next!, daysAway, happeningNow: daysAway === 0 };
};

/** The bigger things ahead, each once at its next date, for the homepage. */
export function upcomingPicks(today: string): UpcomingEvent<CalendarEvent>[] {
  const seen = new Set<string>();
  return OCCURRENCES.filter((o) => {
    if (!o.event.pick || o.day < today || seen.has(o.event.id)) return false;
    seen.add(o.event.id);
    return true;
  }).map((o) => asUpcoming(o, today));
}

/** Everything a subscriber gets: one-off dates from `today` on, without the weekly classes. */
export const feedEvents = (today: string): CalendarEvent[] => oneOffs(OCCURRENCES.filter((o) => o.day >= today)).map(asCalendarEvent);
