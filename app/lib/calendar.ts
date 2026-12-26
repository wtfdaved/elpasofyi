import type { AnnualEvent } from '../content/events';
import { SITE } from '../content/site';

/**
 * "Add to calendar" for events with a confirmed date. Our dates are days, not
 * times, so both the .ics file and the Google link are all-day entries; the
 * detail line carries a start time when the organizer gave one.
 */

const compact = (iso: string) => iso.replace(/-/g, '');

/** The day after an ISO date, because calendars treat an all-day end as exclusive. */
function dayAfter(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function details(event: AnnualEvent): string {
  return [event.next?.detail, event.what, `More: ${SITE.url}/events`].filter(Boolean).join('\n\n');
}

export function googleCalendarUrl(event: AnnualEvent): string | null {
  if (!event.next) return null;
  const end = event.next.end ?? event.next.start;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.name,
    dates: `${compact(event.next.start)}/${compact(dayAfter(end))}`,
    location: `${event.where}, El Paso, TX`,
    details: details(event),
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Escapes text for an iCalendar property value. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Folds a content line at 74 characters, as RFC 5545 asks. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join('\r\n');
}

export function icsFor(event: AnnualEvent, now: Date = new Date()): string | null {
  if (!event.next) return null;
  const end = event.next.end ?? event.next.start;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//elpaso.fyi//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.slug}-${event.next.start}@elpaso.fyi`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(event.next.start)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(end))}`,
    `SUMMARY:${esc(event.name)}`,
    `LOCATION:${esc(`${event.where}, El Paso, TX`)}`,
    `DESCRIPTION:${esc(details(event))}`,
    `URL:${event.source?.url ?? `${SITE.url}/events`}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
