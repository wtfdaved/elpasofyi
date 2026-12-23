import { NextResponse } from 'next/server';
import { getWeather } from '../../lib/weather';

/**
 * The header's weather spot reads this. The NWS is called at most every
 * 10 minutes, and browsers and Vercel's edge cache the answer, so a busy day on
 * the site is still only a handful of NWS calls.
 */
export const revalidate = 600;

export async function GET() {
  const report = await getWeather();
  if (!report) {
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { 'Cache-Control': 'public, s-maxage=60' } },
    );
  }
  return NextResponse.json(
    { ok: true, now: report.now, days: report.days.slice(0, 5), updated: report.updated },
    { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=1800' } },
  );
}
