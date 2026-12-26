import type { UpcomingEvent } from '../content/events';
import { SITE } from '../content/site';

/**
 * schema.org Event data for events with a confirmed date, so search results
 * can show them as events. Only what we checked goes in: the dates, the place
 * and the organizer's page. No times, prices or tickets we did not confirm.
 */
export function eventSchemas(list: UpcomingEvent[]) {
  return list.map(({ event, date }) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.what,
    startDate: date.start,
    endDate: date.end ?? date.start,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.where,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'El Paso',
        addressRegion: 'TX',
        addressCountry: 'US',
      },
    },
    url: event.source?.url ?? `${SITE.url}/events`,
    ...(event.source ? { organizer: { '@type': 'Organization', name: event.source.label, url: event.source.url } } : {}),
  }));
}
