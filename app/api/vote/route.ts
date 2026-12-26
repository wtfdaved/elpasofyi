import { NextResponse, type NextRequest } from 'next/server';
import { elPasoToday } from '@/app/content/sponsors';
import {
  RC_LIVE,
  RC_MIN_TO_SHOW,
  RC_NETWORK_CAP,
  RC_SHOW_TOP,
  RC_YEAR,
  rcCategory,
  rcPhaseHere,
  standings,
  voteProblem,
} from '@/app/content/readers-choice';
import { castVote, storeConfig, tally, votedToday } from '@/app/lib/votestore';

export const dynamic = 'force-dynamic';

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  return (fwd?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim();
}

/** Votes only come from our own pages. */
function sameSite(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

/**
 * GET /api/vote?device=…            → what this browser voted for today, every category
 * GET /api/vote?category=…&device=… → that, plus the category's standings
 */
export async function GET(req: NextRequest) {
  const today = elPasoToday();
  const phase = rcPhaseHere(today);
  const { ready } = storeConfig();
  const category = req.nextUrl.searchParams.get('category') || '';
  const device = req.nextUrl.searchParams.get('device') || '';
  if (!ready) return json({ phase, ready, voted: {}, standings: null });

  try {
    const okDevice = /^[a-z0-9-]{8,64}$/.test(device);
    const voted = okDevice
      ? await votedToday({ year: RC_YEAR, day: today, device, categories: category ? [category] : RC_LIVE.map((c) => c.slug) })
      : {};
    let board = null;
    const cat = category ? rcCategory(category) : undefined;
    if (cat) {
      const s = standings(await tally(RC_YEAR, cat.slug), cat);
      const show = phase === 'closed' || s.total >= RC_MIN_TO_SHOW;
      board = { total: s.total, show, min: RC_MIN_TO_SHOW, rows: show ? s.rows.slice(0, RC_SHOW_TOP) : [] };
    }
    return json({ phase, ready, voted, standings: board });
  } catch {
    return json({ phase, ready: false, voted: {}, standings: null });
  }
}

export async function POST(req: NextRequest) {
  const today = elPasoToday();
  if (rcPhaseHere(today) !== 'open') return json({ ok: false, error: 'Voting is not open right now.' }, 403);
  if (!storeConfig().ready) return json({ ok: false, error: 'Voting opens soon.' }, 503);
  if (!sameSite(req)) return json({ ok: false, error: 'Bad request.' }, 400);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'Bad request.' }, 400);
  }
  const problem = voteProblem(body);
  if (problem) return json({ ok: false, error: problem }, 400);
  const { category, place, device } = body as { category: string; place: string; device: string };

  try {
    const result = await castVote({ year: RC_YEAR, day: today, category, place, device, ip: clientIp(req), cap: RC_NETWORK_CAP });
    if (result === 'already') return json({ ok: false, already: true, error: 'You already voted in this category today. Come back tomorrow.' }, 409);
    if (result === 'capped') return json({ ok: false, error: 'This network has hit today\u2019s limit for this category. Try again tomorrow.' }, 429);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'Something went wrong. Try again in a minute.' }, 502);
  }
}
