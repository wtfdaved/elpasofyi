import { ANNUAL_EVENTS } from '../../content/events';
import { icsFeed } from '../../lib/calendar';
import { feedEvents } from '../../lib/dated';
import { elPasoDay } from '../../lib/weekend';

// The whole calendar, for people who subscribe in Apple, Google or Outlook Calendar.
export const dynamic = 'force-static';
export const revalidate = 3600;

export function GET() {
  return new Response(icsFeed([...ANNUAL_EVENTS, ...feedEvents(elPasoDay(new Date()))]), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
