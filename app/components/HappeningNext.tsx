import { CalendarDays, ExternalLink } from 'lucide-react';
import { formatEventDate, upcomingEvents, type CalendarEvent, type UpcomingEvent } from '../content/events';
import AddToCalendar from './AddToCalendar';
import StayNearLink from './StayNearLink';
import { HOTEL_LINK_NOTE, hotelsNearEvent, hotelsNearPlace } from '../lib/event-stays';

/**
 * A date label, not a clock: the calendar knows days, not start times, so an event
 * on its own day reads "Today" (not "Happening now" before it starts or after it ends),
 * and a multi-day event already underway reads "Ongoing".
 */
export function countdown(daysAway: number, happeningNow: boolean): string {
  if (daysAway === 0) return 'Today';
  if (happeningNow) return 'Ongoing';
  if (daysAway === 1) return 'Tomorrow';
  if (daysAway < 21) return `In ${daysAway} days`;
  if (daysAway < 70) return `In ${Math.round(daysAway / 7)} weeks`;
  return `In ${Math.round(daysAway / 30)} months`;
}

/** Hotels near a yearly event's venue, or near a dated event's place when it has a page here. */
const hotelsNear = (event: CalendarEvent) =>
  event.uid ? hotelsNearPlace(event.placeHref, 'calendar_event_card') : hotelsNearEvent(event.slug)?.href;

/**
 * The next confirmed events on the calendar. Recomputed from the current date,
 * so it moves forward on its own as dates pass.
 */
export default function HappeningNext({
  limit = 4,
  tone = 'light',
  events,
  columns = 'sm:grid-cols-2',
}: {
  limit?: number;
  tone?: 'light' | 'dark';
  /** A list to show instead of the next ones on the calendar, e.g. one weekend's. */
  events?: UpcomingEvent<CalendarEvent>[];
  columns?: string;
}) {
  const upcoming: UpcomingEvent<CalendarEvent>[] = (events ?? upcomingEvents()).slice(0, limit);
  if (upcoming.length === 0) return null;

  const dark = tone === 'dark';

  return (
    <ul className={`grid gap-4 ${columns}`}>
      {upcoming.map(({ event, date, daysAway, happeningNow }) => (
        <li
          key={event.slug}
          className={
            dark
              ? 'rounded-card border border-white/15 bg-white/5 p-5'
              : 'card p-5'
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                happeningNow || daysAway < 14
                  ? 'chip chip-active'
                  : dark
                    ? 'chip border-white/20 bg-transparent text-white/70'
                    : 'chip'
              }
            >
              {countdown(daysAway, happeningNow)}
            </span>
            <span
              className={`font-bold text-[0.7rem] uppercase tracking-widest ${dark ? 'text-white/75' : 'text-ink-faint'}`}
            >
              {formatEventDate(date)}
            </span>
          </div>

          <h3 className={`mt-3 text-lg leading-snug ${dark ? 'text-white' : ''}`}>{event.name}</h3>
          <p className={`mt-1 text-sm ${dark ? 'text-white/75' : 'text-ink-faint'}`}>{event.where}</p>
          {date.detail && (
            <p className={`mt-2 text-sm ${dark ? 'text-white/75' : 'text-ink-soft'}`}>{date.detail}</p>
          )}

          {event.source && (
            <a
              href={event.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold ${dark ? 'text-gold hover:text-white' : 'text-sun hover:text-sun-deep'}`}
            >
              {event.source.label} <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <AddToCalendar event={event} dark={dark} />
          {(() => {
            const stay = hotelsNear(event);
            return stay ? <StayNearLink href={stay} dark={dark} className="mt-3" /> : null;
          })()}
        </li>
      ))}
      {upcoming.some(({ event }) => hotelsNear(event)) && (
        <li className={`list-none text-xs sm:col-span-full ${dark ? 'text-white/60' : 'text-ink-faint'}`}>{HOTEL_LINK_NOTE}</li>
      )}
    </ul>
  );
}

export function HappeningNextHeading({ className = '' }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2 ${className}`}>
      <CalendarDays className="h-4 w-4 text-sun" />
      <span className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-sun">Happening next</span>
    </p>
  );
}
