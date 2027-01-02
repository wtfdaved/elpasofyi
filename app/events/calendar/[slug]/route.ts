import { ANNUAL_EVENTS, type CalendarEvent } from '../../../content/events';
import { icsFor } from '../../../lib/calendar';
import { OCCURRENCES, asCalendarEvent } from '../../../lib/dated';
import { addDays, elPasoDay } from '../../../lib/weekend';

export const revalidate = 3600;

export function generateStaticParams() {
  // A week back, so a link on a page someone left open still works.
  const from = addDays(elPasoDay(new Date()), -7);
  return [
    ...ANNUAL_EVENTS.filter((e) => e.next).map((e) => ({ slug: e.slug })),
    ...OCCURRENCES.filter((o) => o.day >= from).map((o) => ({ slug: o.uid })),
  ];
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dated = OCCURRENCES.find((o) => o.uid === slug);
  const event: CalendarEvent | undefined = dated ? asCalendarEvent(dated) : ANNUAL_EVENTS.find((e) => e.slug === slug);
  const ics = event ? icsFor(event) : null;
  if (!event || !ics) return new Response('Not found', { status: 404 });
  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}.ics"`,
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
}
