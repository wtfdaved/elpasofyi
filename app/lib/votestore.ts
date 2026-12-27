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

export type CastResult = 'ok' | 'already' | 'capped';

/**
 * Records one vote. Order matters: the network cap is checked first, then the
 * one-per-browser-per-day lock, and only then is the tally changed.
 */
export async function castVote(opts: {
  year: number;
  day: string;
  category: string;
  place: string;
  device: string;
  ip: string;
  cap: number;
}): Promise<CastResult> {
  const { prefix } = storeConfig();
  const base = `${prefix}:${opts.year}`;
  const netKey = `${base}:net:${opts.day}:${opts.category}:${networkKey(opts.ip, opts.day)}`;
  const devKey = `${base}:dev:${opts.day}:${opts.category}:${opts.device}`;

  const [count] = await pipeline([
    ['INCR', netKey],
    ['EXPIRE', netKey, TWO_DAYS],
  ]);
  if (Number(count) > opts.cap) return 'capped';

  const [locked] = await pipeline([['SET', devKey, opts.place, 'NX', 'EX', TWO_DAYS]]);
  if (locked !== 'OK') {
    await pipeline([['DECR', netKey]]);
    return 'already';
  }

  await pipeline([['HINCRBY', `${base}:tally:${opts.category}`, opts.place, 1]]);
  return 'ok';
}

/** What this browser already voted for today, by category. */
export async function votedToday(opts: { year: number; day: string; device: string; categories: string[] }) {
  const { prefix } = storeConfig();
  const base = `${prefix}:${opts.year}`;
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
export async function tally(year: number, category: string): Promise<Record<string, number>> {
  const { prefix } = storeConfig();
  const [flat] = await pipeline([['HGETALL', `${prefix}:${year}:tally:${category}`]]);
  const out: Record<string, number> = {};
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = Number(flat[i + 1]);
  }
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
