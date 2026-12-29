/**
 * Readers' Choice: each month's ballot, fixed once voting opens.
 *
 * The ballot used to be read from today's Eat list on every request, so a
 * place added mid-month was missing from pages built earlier, and a place
 * that later left the list vanished from a closed month's results, taking
 * its votes with it. Now a round's categories and nominees are saved the
 * first time that round is used (its opening day), and every vote, standing
 * and result for that round is checked and counted against that saved list.
 *
 * - The January edition's list is saved here in code (rc-ballot-2027-01.ts),
 *   exactly as it was when voting opened on Dec 28, 2026.
 * - Later rounds are saved in the vote store on their first request
 *   (votestore.saveBallotOnce: written only if none is there yet, never
 *   changed after), from the Eat list as it stands that day. If that saved
 *   list is missing or damaged, the month takes no votes and shows no
 *   standings or results until a good one is there; nothing ever falls back
 *   to today's Eat list.
 * - Votes and totals already cast are never rewritten.
 */
import { RC_LIVE, RC_MIN_TO_SHOW, RC_RUNNERS_UP, nominees, type RcCategoryResult } from '../content/readers-choice';
import { RC_BALLOT_2027_01 } from './rc-ballot-2027-01';

export interface BallotNominee {
  slug: string;
  name: string;
  kind: string;
  area: string;
}

export interface BallotCategory {
  slug: string;
  title: string;
  nominees: BallotNominee[];
}

export interface SavedBallot {
  /** "2027-02" */
  round: string;
  /** El Paso date the list was saved. */
  savedOn: string;
  categories: BallotCategory[];
}

/** Ballots saved in code, by round id. */
const IN_CODE: Record<string, SavedBallot> = { [RC_BALLOT_2027_01.round]: RC_BALLOT_2027_01 };

export function codeBallot(roundId: string): SavedBallot | undefined {
  return IN_CODE[roundId];
}

/** A round's ballot built from today's Eat list (what gets saved on its opening day). */
export function ballotFromDirectory(roundId: string, savedOn: string): SavedBallot {
  return {
    round: roundId,
    savedOn,
    categories: RC_LIVE.map((c) => ({
      slug: c.slug,
      title: c.title,
      nominees: nominees(c).map((p) => ({ slug: p.slug, name: p.name, kind: p.kind, area: p.area })),
    })),
  };
}

/** The ballot to save for a round: the one in code if there is one, else today's Eat list. */
export function ballotSeed(roundId: string, today: string): SavedBallot {
  return codeBallot(roundId) ?? ballotFromDirectory(roundId, today);
}

/** A stored ballot back from JSON, or undefined if it isn't a well-formed ballot for that round. */
export function parseBallot(raw: unknown, roundId: string): SavedBallot | undefined {
  let b: unknown = raw;
  if (typeof raw === 'string') {
    try {
      b = JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  if (!b || typeof b !== 'object') return undefined;
  const o = b as SavedBallot;
  if (o.round !== roundId || !Array.isArray(o.categories) || !o.categories.length) return undefined;
  const okNominee = (n: BallotNominee) => n && typeof n.slug === 'string' && typeof n.name === 'string';
  const okCat = (c: BallotCategory) => c && typeof c.slug === 'string' && typeof c.title === 'string' && Array.isArray(c.nominees) && c.nominees.every(okNominee);
  return o.categories.every(okCat) ? o : undefined;
}

export function ballotCategory(ballot: SavedBallot, slug: string): BallotCategory | undefined {
  return ballot.categories.find((c) => c.slug === slug);
}

/** Checks a vote against the round's saved ballot. Returns an error message, or null when it is fine. */
export function ballotVoteProblem(body: unknown, ballot: SavedBallot): string | null {
  if (!body || typeof body !== 'object') return 'Bad request.';
  const b = body as Record<string, unknown>;
  if (typeof b.website === 'string' && b.website.trim() !== '') return 'Bad request.'; // honeypot
  if (typeof b.category !== 'string' || typeof b.place !== 'string' || typeof b.device !== 'string') return 'Bad request.';
  if (!/^[a-z0-9-]{8,64}$/.test(b.device)) return 'Bad request.';
  const cat = ballotCategory(ballot, b.category);
  if (!cat) return 'That category is not on the ballot.';
  if (!cat.nominees.some((p) => p.slug === b.place)) return 'That place is not on this ballot.';
  return null;
}

type Row = { slug: string; name: string; votes: number; share: number };

/** Standings for one category, counted only against that round's saved nominees. Ties sort A to Z. */
export function ballotStandings(tally: Record<string, number>, cat: BallotCategory): { total: number; rows: Row[] } {
  const allowed = new Map(cat.nominees.map((p) => [p.slug, p.name]));
  const rows = Object.entries(tally)
    .filter(([slug, n]) => allowed.has(slug) && Number.isFinite(n) && n > 0)
    .map(([slug, votes]) => ({ slug, name: allowed.get(slug)!, votes, share: 0 }));
  const total = rows.reduce((s, r) => s + r.votes, 0);
  for (const r of rows) r.share = total ? Math.round((r.votes / total) * 100) : 0;
  rows.sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  return { total, rows };
}

/** A closed round's results for every category on its saved ballot. */
export function ballotResults(tallies: Record<string, Record<string, number>>, ballot: SavedBallot): RcCategoryResult[] {
  return ballot.categories.map((cat) => {
    const s = ballotStandings(tallies[cat.slug] ?? {}, cat);
    const named = s.total >= RC_MIN_TO_SHOW;
    const top = s.rows[0]?.votes ?? 0;
    const winners = named ? s.rows.filter((r) => r.votes === top) : [];
    const runnersUp = named ? s.rows.slice(winners.length, winners.length + RC_RUNNERS_UP) : [];
    return { slug: cat.slug, title: cat.title, total: s.total, named, tie: winners.length > 1, winners, runnersUp };
  });
}
