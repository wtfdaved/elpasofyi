/**
 * Readers' Choice voting, in plain web Request and Response so both hosts can
 * serve it: Vercel through app/api/vote/route.ts, Cloudflare through
 * functions/api/vote.ts.
 */
import { createHash } from 'node:crypto';
import { elPasoToday } from '../content/sponsors';
import {
  RC_MIN_TO_SHOW,
  RC_NETWORK_CAP,
  RC_SHOW_TOP,
  rcClosedRounds,
  rcRound,
  rcRoundById,
  rcPhaseHere,
  type RcRound,
} from '../content/readers-choice';
import { castVote, readBallot, saveBallotOnce, storeConfig, tallies, tally, votedToday } from './votestore';
import {
  ballotCategory,
  ballotResults,
  ballotStandings,
  ballotVoteProblem,
  codeBallot,
  ballotFromDirectory,
  parseBallot,
  type SavedBallot,
} from './rc-ballot';

/**
 * The open round's ballot. January's is saved in code. A later round's is
 * saved in the store on its first request (its opening day) and read back on
 * every request after that, so every server answers the same: none keeps
 * taking votes from a copy it remembers once the saved list is gone. A list
 * lost after its first save, or once the month has votes in any category, is
 * never rebuilt. When the saved list is missing or damaged the answer is null:
 * the round takes no votes and shows no standings until a good one is there.
 */
async function openBallot(round: RcRound, today: string): Promise<{ ballot: SavedBallot; id: string } | null> {
  const inCode = codeBallot(round.id);
  if (inCode) return { ballot: inCode, id: '' };
  const seed = ballotFromDirectory(round.id, today);
  const raw = await saveBallotOnce(round.key, JSON.stringify(seed), seed.categories.map((c) => c.slug));
  const ballot = parseBallot(raw, round.id);
  // The list's fingerprint goes to the ballot and back with each vote, so a vote
  // counts only against exactly the list the reader was shown.
  return ballot && raw ? { ballot, id: createHash('sha1').update(raw, 'utf8').digest('hex') } : null;
}

/**
 * A closed round's ballot: January's from code, a later round's as saved
 * while it was open, read fresh each time. Never writes, and never falls back
 * to today's Eat list: with no good saved list the answer is null and the
 * round shows no results.
 */
async function closedBallot(round: RcRound): Promise<SavedBallot | null> {
  const inCode = codeBallot(round.id);
  if (inCode) return inCode;
  return parseBallot(await readBallot(round.key), round.id) ?? null;
}

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function clientIp(req: Request): string {
  const cf = req.headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const fwd = req.headers.get('x-forwarded-for');
  return (fwd?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim();
}

/** Votes only come from our own pages. */
function sameSite(req: Request): boolean {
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
export async function voteGet(req: Request) {
  const today = elPasoToday();
  const phase = rcPhaseHere(today);
  const round = rcRound(today);
  const { ready } = storeConfig();
  const params = new URL(req.url).searchParams;
  const category = params.get('category') || '';
  const device = params.get('device') || '';
  if (!ready) return json({ phase, round: round.id, roundLabel: round.label, ready, voted: {}, standings: null });

  try {
    const opened = await openBallot(round, today);
    // No good saved list for this month yet: take no votes and show nothing until there is one.
    if (!opened) return json({ phase, round: round.id, roundLabel: round.label, ready: false, ballotMissing: true, voted: {}, standings: null });
    const saved = opened.ballot;
    const okDevice = /^[a-z0-9-]{8,64}$/.test(device);
    const voted = okDevice
      ? await votedToday({ round: round.key, day: today, device, categories: category ? [category] : saved.categories.map((c) => c.slug) })
      : {};
    let board = null;
    const cat = category ? ballotCategory(saved, category) : undefined;
    // This month's saved ballot for the category, with each place's details, so a
    // page built before a nominee was added, or left open into a new month, shows the right places.
    // A category that isn't on this month's saved ballot gets an empty list, so the page shows no places for it.
    const ballot = category ? (cat ? cat.nominees : []) : undefined;
    if (cat) {
      const s = ballotStandings(await tally(round.key, cat.slug), cat);
      const show = phase === 'closed' || s.total >= RC_MIN_TO_SHOW;
      board = { total: s.total, show, min: RC_MIN_TO_SHOW, rows: show ? s.rows.slice(0, RC_SHOW_TOP) : [] };
    }
    return json({ phase, round: round.id, roundLabel: round.label, ready, voted, standings: board, nominees: ballot, onBallot: category ? Boolean(cat) : undefined, ballotId: opened.id || undefined });
  } catch {
    return json({ phase, round: round.id, roundLabel: round.label, ready: false, voted: {}, standings: null });
  }
}

export async function votePost(req: Request) {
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
  // The ballot says which month it is voting in. A ballot left open from last
  // month, or one that names no month, is turned back so its pick never lands
  // in a different month. The reader is shown this month's ballot to pick again.
  const round = rcRound(today);
  let opened: { ballot: SavedBallot; id: string } | null;
  try {
    opened = await openBallot(round, today);
  } catch {
    return json({ ok: false, error: 'Your vote didn\u2019t go through. Please try again.' }, 503);
  }
  if (!opened) return json({ ok: false, error: 'This month\u2019s ballot is not ready yet, so that pick was not counted. Try again later.' }, 503);
  const saved = opened.ballot;
  const sent = (body as { round?: unknown } | null)?.round;
  if (sent !== round.id) {
    const sentRound = typeof sent === 'string' ? rcRoundById(sent) : undefined;
    const old = sentRound && sentRound.closes < today ? sentRound : undefined;
    return json(
      {
        ok: false,
        roundChanged: true,
        round: round.id,
        roundLabel: round.label,
        error: old
          ? `Voting in the ${old.label} has closed, so that pick was not counted. This is now the ${round.label} ballot: pick again.`
          : 'This ballot is out of date, so that pick was not counted. Reload the page and pick again.',
      },
      409,
    );
  }

  // After January, a vote counts only against exactly the list this ballot loaded with.
  const changedNotice = {
    ok: false,
    roundChanged: true,
    round: round.id,
    roundLabel: round.label,
    error: 'This month\u2019s ballot changed while the page was open, so that pick was not counted. Pick again.',
  };
  if (opened.id && (body as { ballotId?: unknown }).ballotId !== opened.id) return json(changedNotice, 409);

  const problem = ballotVoteProblem(body, saved);
  if (problem) return json({ ok: false, error: problem }, 400);
  const { category, place, device } = body as { category: string; place: string; device: string };

  try {
    const result = await castVote({ round: round.key, day: today, category, place, device, ip: clientIp(req), cap: RC_NETWORK_CAP, needsBallot: Boolean(opened.id), ballotSha: opened.id });
    if (result === 'already') return json({ ok: false, already: true, error: 'You already voted in this category today. Come back tomorrow.' }, 409);
    if (result === 'capped') return json({ ok: false, error: 'This network has hit today\u2019s limit for this category. Try again tomorrow.' }, 429);
    if (result === 'changed') return json(changedNotice, 409);
    if (result === 'noballot') return json({ ok: false, error: 'This month\u2019s ballot is not ready yet, so that pick was not counted. Try again later.' }, 503);
    if (result === 'retry') return json({ ok: false, error: 'Your vote didn\u2019t go through. Please try again.' }, 503);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'Something went wrong. Try again in a minute.' }, 502);
  }
}

/**
 * GET /api/vote/results?round=2027-01 → that round's final results, every category.
 * Only for a round whose voting has ended; a round still open gets nothing, so
 * no one can read a month's standings as a result before it closes.
 * GET /api/vote/results                → which rounds have results.
 */
export async function voteResults(req: Request) {
  const today = elPasoToday();
  const closed = rcClosedRounds(today);
  const id = new URL(req.url).searchParams.get('round') || '';
  const list = closed.map((r) => ({ id: r.id, label: r.label, year: r.year, opens: r.opens, closes: r.closes, winnersWhen: r.winnersWhen }));
  if (!id) return json({ rounds: list });
  const round = rcRoundById(id);
  if (!round) return json({ error: 'No such round.' }, 404);
  if (!closed.some((r) => r.id === round.id)) return json({ round: round.id, closed: false, results: null });
  if (!storeConfig().ready) return json({ round: round.id, closed: true, ready: false, results: null }, 503);
  try {
    const saved = await closedBallot(round);
    if (!saved) return json({ round: round.id, closed: true, ready: false, ballotMissing: true, results: null }, 503);
    const results = ballotResults(await tallies(round.key, saved.categories.map((c) => c.slug)), saved);
    return Response.json(
      { round: round.id, label: round.label, closed: true, ready: true, min: RC_MIN_TO_SHOW, results },
      { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600' } },
    );
  } catch {
    return json({ round: round.id, closed: true, ready: false, results: null }, 502);
  }
}
