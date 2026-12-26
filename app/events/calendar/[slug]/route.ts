import { ANNUAL_EVENTS } from '../../../content/events';
import { icsFor } from '../../../lib/calendar';

export const revalidate = 3600;

export function generateStaticParams() {
  return ANNUAL_EVENTS.filter((e) => e.next).map((e) => ({ slug: e.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = ANNUAL_EVENTS.find((e) => e.slug === slug);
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
