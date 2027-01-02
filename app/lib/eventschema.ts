import type { CalendarEvent, UpcomingEvent } from '../content/events';
import { SITE } from '../content/site';
import { calendarSpan, elPasoIso } from './calendar';

const elPasoDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });

/**
 * schema.org Event data for events with a confirmed date, so search results
 * can show them as events. Only what we checked goes in: the dates, the place
 * and the organizer's page. A start or end time goes in only when the
 * organizer posted it. No prices or tickets we did not confirm.
 */
export function eventSchemas(list: UpcomingEvent<CalendarEvent>[]) {
  return list.map(({ event, date }) => {
    const span = calendarSpan(date);
    const startDate = date.startTime ? elPasoIso(date.start, date.startTime) : date.start;
    // A posted end time past midnight (8:30 p.m. to 12:30 a.m.) belongs to the next day.
    const endDate = !span.allDay && span.endPosted && date.endTime ? elPasoIso(elPasoDay(span.end), date.endTime) : (date.end ?? date.start);
    const { locality, region } = event.town ?? { locality: 'El Paso', region: 'TX' };
    return {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.name,
      description: event.what,
      startDate,
      endDate,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place',
        name: event.where,
        address: {
          '@type': 'PostalAddress',
          addressLocality: locality,
          addressRegion: region,
          addressCountry: 'US',
        },
      },
      url: event.source?.url ?? `${SITE.url}/events`,
      // A dated event links to its listing, which is not always the organizer (Visit El Paso, a ticket seller).
      ...(event.source && !event.uid ? { organizer: { '@type': 'Organization', name: event.source.label, url: event.source.url } } : {}),
    };
  });
}
