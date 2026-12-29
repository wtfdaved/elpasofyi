import { createHmac } from 'node:crypto';

/**
 * Vote storage for Readers' Choice: an Upstash Redis database, reached over its
 * REST API so no extra package is needed. Values come from the hosting
 * environment (Vercel → Storage → Upstash Redis adds them for you):
 *   KV_REST_API_URL and KV_REST_API_TOKEN   (names Vercel's Upstash setup uses)
 *   or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
 *
 * Preview deploys write under their own prefix, so testing a preview never
 * changes the real count.
 *
 * Keys are `rc:<env>:<round>:…`. Each monthly round has its own key (see
 * RcRound.key in app/content/readers-choice.ts), so one month never touches
 * another month's tallies. The January edition's key is '2027'.
 */

export function storeConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/$/, '');
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  // Vercel sets VERCEL_ENV; on Cloudflare, wrangler.toml sets SITE_ENV for the live site.
  const live = process.env.VERCEL_ENV === 'production' || process.env.SITE_ENV === 'production';
  const env = live ? 'prod' : 'test';
  return { url, token, ready: Boolean(url && token), prefix: `rc:${env}` };
}

type Cmd = (string | number)[];

async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  const { url, token } = storeConfig();
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`store ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => {
    if (r.error) throw new Error('store error');
    return r.result;
  });
}

/** A one-way fingerprint of the network address, changed daily, so we never keep the address itself. */
export function networkKey(ip: string, day: string): string {
  const { token } = storeConfig();
  return createHmac('sha256', `${token}:${day}`).update(ip).digest('hex').slice(0, 24);
}

const TWO_DAYS = 60 * 60 * 48;

export type CastResult = 'ok' | 'already' | 'capped' | 'retry' | 'noballot' | 'changed';

/**
 * The whole vote as one Redis script, so it happens all at once or not at all.
 * It used to be three separate requests: if the last one (the tally) failed,
 * the browser was already locked, so the voter was told "you already voted"
 * on retry and the vote was never counted.
 *
 * Same order as before: the network cap first, then the one-per-browser-per-day
 * lock, and only then the tally.
 *
 * Redis doesn't undo earlier writes when a script hits an error partway, so if
 * the tally step itself fails, the script takes back the lock and the network
 * count it just added and answers 'retry'. The reader is asked to try again
 * instead of being locked out for the day with no vote counted.
 * A counted vote also marks the round as used (KEYS[4], never removed), so a
 * month with votes in it is never given a rebuilt nominee list, whatever
 * category the votes were in. When KEYS[5] is given it is the round's saved
 * nominee list: with it missing, nothing is counted and the answer is
 * 'noballot', so every server stops at once, not only those that never read it.
 * With ARGV[4] set too, the vote counts only if the saved list is exactly the
 * one the ballot loaded with (its SHA-1); otherwise the answer is 'changed'.
 * KEYS: network counter, browser lock, category tally, round-used marker, [saved list].
 * ARGV: cap, seconds to keep, place, [SHA-1 of the list the ballot loaded].
 */
export const CAST_SCRIPT = `
if KEYS[5] then
  local b = redis.call('GET', KEYS[5])
  if not b then return 'noballot' end
  if ARGV[4] and ARGV[4] ~= '' then
    local ok, h = pcall(redis.sha1hex, b)
    if not ok then h = '' end
    if h ~= ARGV[4] then return 'changed' end
  end
end
local n = redis.call('INCR', KEYS[1])
redis.call('EXPIRE', KEYS[1], ARGV[2])
if n > tonumber(ARGV[1]) then return 'capped' end
if not redis.call('SET', KEYS[2], ARGV[3], 'NX', 'EX', ARGV[2]) then
  redis.call('DECR', KEYS[1])
  return 'already'
end
local counted = redis.pcall('HINCRBY', KEYS[3], ARGV[3], 1)
if type(counted) == 'table' and counted.err then
  redis.call('DEL', KEYS[2])
  redis.call('DECR', KEYS[1])
  return 'retry'
end
redis.call('SET', KEYS[4], '1')
return 'ok'
`;

/** Records one vote in a single step (see CAST_SCRIPT). */
export async function castVote(opts: {
  /** The round's store key. */
  round: string;
  day: string;
  category: string;
  place: string;
  device: string;
  ip: string;
  cap: number;
  /** Count the vote only while the round's saved nominee list is there (every month after January). */
  needsBallot?: boolean;
  /** With needsBallot: the SHA-1 of the saved list the ballot loaded; the vote counts only if it still matches. */
  ballotSha?: string;
}): Promise<CastResult> {
  const { prefix } = storeConfig();
  const base = `${prefix}:${opts.round}`;
  const netKey = `${base}:net:${opts.day}:${opts.category}:${networkKey(opts.ip, opts.day)}`;
  const devKey = `${base}:dev:${opts.day}:${opts.category}:${opts.device}`;
  const tallyKey = `${base}:tally:${opts.category}`;

  const keys = [netKey, devKey, tallyKey, `${base}:used`, ...(opts.needsBallot ? [`${base}:ballot`] : [])];
  const argv = [opts.cap, TWO_DAYS, opts.place, ...(opts.needsBallot && opts.ballotSha ? [opts.ballotSha] : [])];
  const [result] = await pipeline([['EVAL', CAST_SCRIPT, keys.length, ...keys, ...argv]]);
  if (result === 'ok' || result === 'already' || result === 'capped' || result === 'retry' || result === 'noballot' || result === 'changed') return result;
  throw new Error('store error');
}

/** What this browser already voted for today, by category. */
export async function votedToday(opts: { round: string; day: string; device: string; categories: string[] }) {
  const { prefix } = storeConfig();
  const base = `${prefix}:${opts.round}`;
  // One MGET counts as one command on Upstash's free plan, however many categories it reads.
  const [vals] = await pipeline([['MGET', ...opts.categories.map((c) => `${base}:dev:${opts.day}:${c}:${opts.device}`)]]);
  const res = Array.isArray(vals) ? vals : [];
  const out: Record<string, string> = {};
  opts.categories.forEach((c, i) => {
    if (typeof res[i] === 'string') out[c] = res[i] as string;
  });
  return out;
}

/** Raw tally for one category: place slug → votes. */
export async function tally(round: string, category: string): Promise<Record<string, number>> {
  const { prefix } = storeConfig();
  const [flat] = await pipeline([['HGETALL', `${prefix}:${round}:tally:${category}`]]);
  const out: Record<string, number> = {};
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = Number(flat[i + 1]);
  }
  return out;
}

/** Raw tallies for several categories of one round, in one request. */
export async function tallies(round: string, categories: string[]): Promise<Record<string, Record<string, number>>> {
  const { prefix } = storeConfig();
  const flats = await pipeline(categories.map((c) => ['HGETALL', `${prefix}:${round}:tally:${c}`]));
  const out: Record<string, Record<string, number>> = {};
  categories.forEach((c, i) => {
    const flat = flats[i];
    const t: Record<string, number> = {};
    if (Array.isArray(flat)) for (let j = 0; j + 1 < flat.length; j += 2) t[String(flat[j])] = Number(flat[j + 1]);
    out[c] = t;
  });
  return out;
}

/** A read-only check that the database answers. */
export async function storePing(): Promise<boolean> {
  try {
    const [pong] = await pipeline([['PING']]);
    return pong === 'PONG';
  } catch {
    return false;
  }
}

/**
 * A round's ballot, saved once: the first call writes it and every call, the
 * first included, answers with the one stored. So a round's nominee list is
 * fixed the day it opens and never changes after, whatever happens to the Eat
 * list. One script, so two first visitors at the same moment still save one list.
 *
 * The first save also writes a marker (when it was saved) that is never
 * removed. If the list later goes missing while the marker, or any of the
 * round's vote tallies, is still there, nothing new is saved and the answer is
 * null: the round takes no votes until the list is restored, so votes already
 * cast are never counted against a rebuilt list.
 *
 * Any counted vote, in any category current or since removed, marks the round
 * as used (see CAST_SCRIPT), and a used round is never given a new list.
 *
 * KEYS[1] ballot, KEYS[2] marker, KEYS[3] round-used marker, KEYS[4..] the
 * round's tallies. ARGV[1] ballot, ARGV[2] when.
 */
export const BALLOT_SCRIPT = `
local cur = redis.call('GET', KEYS[1])
if cur then
  redis.call('SET', KEYS[2], ARGV[2], 'NX')
  return cur
end
if redis.call('EXISTS', KEYS[2]) == 1 then return false end
for i = 3, #KEYS do
  if redis.call('EXISTS', KEYS[i]) == 1 then return false end
end
redis.call('SET', KEYS[1], ARGV[1])
redis.call('SET', KEYS[2], ARGV[2])
return ARGV[1]
`;

/**
 * Saves a round's ballot (JSON) if this round never had one and has no votes
 * yet, and returns the saved one, or null when the round's list went missing
 * after it was first saved. `categories` names the tallies to check.
 */
export async function saveBallotOnce(round: string, ballotJson: string, categories: string[] = []): Promise<string | null> {
  const { prefix } = storeConfig();
  const base = `${prefix}:${round}`;
  const keys = [`${base}:ballot`, `${base}:ballot-saved`, `${base}:used`, ...categories.map((c) => `${base}:tally:${c}`)];
  const [saved] = await pipeline([['EVAL', BALLOT_SCRIPT, keys.length, ...keys, ballotJson, new Date().toISOString()]]);
  return typeof saved === 'string' ? saved : null;
}

/** A round's saved ballot (JSON), or null when none was saved. Never writes. */
export async function readBallot(round: string): Promise<string | null> {
  const { prefix } = storeConfig();
  const [saved] = await pipeline([['GET', `${prefix}:${round}:ballot`]]);
  return typeof saved === 'string' ? saved : null;
}
