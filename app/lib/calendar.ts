import { eventLocation, type CalendarEvent, type ConfirmedDate } from '../content/events';
import { SITE } from '../content/site';

/**
 * "Add to calendar" for events with a confirmed date.
 *
 * When the organizer posted a start time (`startTime`), the entry is saved at
 * that time in El Paso, converted to UTC so every calendar app shows it right
 * wherever the reader is. Without a posted time it stays an all-day entry.
 * With a start time but no posted end time, the entry is one hour long and the
 * description says no end time is posted.
 */

const ZONE = 'America/Denver';
const compact = (iso: string) => iso.replace(/-/g, '');

/** The day after an ISO date, because calendars treat an all-day end as exclusive. */
function dayAfter(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Minutes El Paso is ahead of UTC at a moment (−420 in winter, −360 in summer). */
function zoneOffsetMinutes(ms: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - ms) / 60_000);
}

/** The UTC moment of an El Paso wall-clock date and "HH:MM" time. */
export function elPasoMoment(iso: string, hhmm: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const [h, mi] = hhmm.split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, h, mi);
  let ms = wall - zoneOffsetMinutes(wall) * 60_000;
  ms = wall - zoneOffsetMinutes(ms) * 60_000; // settle on the right side of a DST change
  return new Date(ms);
}

/** "2026-12-31T12:00:00-07:00": an El Paso time with its offset, for schema.org. */
export function elPasoIso(iso: string, hhmm: string): string {
  const off = zoneOffsetMinutes(elPasoMoment(iso, hhmm).getTime());
  const sign = off < 0 ? '-' : '+';
  const abs = Math.abs(off);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${iso}T${hhmm}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** "20261231T190000Z" */
const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

type Span =
  | { allDay: true; start: string; endExclusive: string }
  | { allDay: false; start: Date; end: Date; endPosted: boolean };

/** When an entry starts and ends, from what the organizer posted. */
export function calendarSpan(date: ConfirmedDate): Span {
  const lastDay = date.end ?? date.start;
  if (!date.startTime) return { allDay: true, start: date.start, endExclusive: dayAfter(lastDay) };
  const start = elPasoMoment(date.start, date.startTime);
  if (date.endTime) {
    let end = elPasoMoment(lastDay, date.endTime);
    // An end time past midnight (8:30 p.m. to 12:30 a.m.) lands on the next day.
    if (end <= start) end = elPasoMoment(dayAfter(lastDay), date.endTime);
    return { allDay: false, start, end, endPosted: true };
  }
  return { allDay: false, start, end: new Date(start.getTime() + 60 * 60_000), endPosted: false };
}

function details(event: CalendarEvent): string {
  const span = event.next ? calendarSpan(event.next) : null;
  const noEnd = span && !span.allDay && !span.endPosted ? 'The start time is the organizer’s. No end time is posted, so this entry is one hour long.' : undefined;
  return [event.next?.detail, noEnd, event.what, `More: ${SITE.url}/events`].filter(Boolean).join('\n\n');
}

export function googleCalendarUrl(event: CalendarEvent): string | null {
  if (!event.next) return null;
  const span = calendarSpan(event.next);
  const dates = span.allDay
    ? `${compact(span.start)}/${compact(span.endExclusive)}`
    : `${utcStamp(span.start)}/${utcStamp(span.end)}`;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.name,
    dates,
    ...(span.allDay ? {} : { ctz: ZONE }),
    location: eventLocation(event),
    details: details(event),
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Escapes text for an iCalendar property value. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/**
 * Folds a content line so no line is longer than 75 bytes, as RFC 5545 asks.
 * Counts UTF-8 bytes, not characters, and never splits a character, so
 * accented letters and emoji come through whole in every calendar app.
 */
export function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    // The first line holds 75 bytes; continuation lines start with a space, so they hold 74 more.
    const limit = out.length === 0 ? 75 : 74;
    if (bytes + n > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

/** One event's VEVENT lines, or null when it has no confirmed date. */
function veventLines(event: CalendarEvent, now: Date): string[] | null {
  if (!event.next) return null;
  const span = calendarSpan(event.next);
  const when = span.allDay
    ? [`DTSTART;VALUE=DATE:${compact(span.start)}`, `DTEND;VALUE=DATE:${compact(span.endExclusive)}`]
    : [`DTSTART:${utcStamp(span.start)}`, `DTEND:${utcStamp(span.end)}`];
  return [
    'BEGIN:VEVENT',
    // Yearly events use the year, not the full date, so a calendar keeps one entry when an event moves to
    // another day. Dated events bring their own ID, with the date in it, because some repeat within a year.
    `UID:${event.uid ?? `${event.slug}-${event.next.start.slice(0, 4)}`}@elpaso.fyi`,
    `DTSTAMP:${utcStamp(now)}`,
    ...when,
    `SUMMARY:${esc(event.name)}`,
    `LOCATION:${esc(eventLocation(event))}`,
    `DESCRIPTION:${esc(details(event))}`,
    `URL:${event.source?.url ?? `${SITE.url}/events`}`,
    'END:VEVENT',
  ];
}

const HEAD = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//elpaso.fyi//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];

export function icsFor(event: CalendarEvent, now: Date = new Date()): string | null {
  const ev = veventLines(event, now);
  if (!ev) return null;
  return [...HEAD, ...ev, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

/** Where the whole calendar lives, for "subscribe" links. */
export const FEED_PATH = '/events/calendar.ics';

/**
 * Every event with a confirmed date that has not ended, as one calendar people
 * can subscribe to. Calendar apps check it again on their own, so new dates
 * show up without anyone doing anything.
 */
export function icsFeed(events: CalendarEvent[], now: Date = new Date()): string {
  const today = now.toLocaleDateString('en-CA', { timeZone: ZONE });
  const live = events.filter((e) => e.next && (e.next.end ?? e.next.start) >= today);
  const lines = [
    ...HEAD,
    'X-WR-CALNAME:El Paso events (elpaso.fyi)',
    'X-WR-CALDESC:Confirmed dates for El Paso events\\, from elpaso.fyi',
    `X-WR-TIMEZONE:${ZONE}`,
    'REFRESH-INTERVAL;VALUE=DURATION:P1D',
    'X-PUBLISHED-TTL:P1D',
    ...live.flatMap((e) => veventLines(e, now) ?? []),
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Subscribe links: Apple and Outlook open webcal://, Google takes the address as a cid. */
export function subscribeLinks(): { webcal: string; google: string; https: string } {
  const host = SITE.url.replace(/^https?:\/\//, '');
  const webcal = `webcal://${host}${FEED_PATH}`;
  return {
    webcal,
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    https: `${SITE.url}${FEED_PATH}`,
  };
}
