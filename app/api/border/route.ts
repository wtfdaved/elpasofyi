import { NextResponse } from 'next/server';
import { getBorderWaits, isPortClosed } from '../../lib/border';

/**
 * The homepage's "right now" strip reads this: the shortest wait CBP is
 * reporting for a standard car lane into the U.S. right now, and where.
 * Cached for 5 minutes, the same as the border wait times page.
 */
export const revalidate = 300;

export async function GET() {
  const report = await getBorderWaits();
  const lanes = (report?.crossings ?? [])
    .filter((c) => !isPortClosed(c.portStatus))
    .flatMap((c) =>
      c.cars
        .filter((l) => l.kind === 'standard' && l.minutes !== null && /delay/i.test(l.status))
        .map((l) => ({ name: c.name, minutes: l.minutes as number })),
    )
    .sort((a, b) => a.minutes - b.minutes);
  if (!report || lanes.length === 0) {
    return NextResponse.json({ ok: false }, { status: 503, headers: { 'Cache-Control': 'public, s-maxage=60' } });
  }
  return NextResponse.json(
    { ok: true, shortest: lanes[0], updated: report.updated },
    { headers: { 'Cache-Control': 'public, max-age=120, s-maxage=300, stale-while-revalidate=600' } },
  );
}
