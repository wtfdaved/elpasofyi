// Readers' Choice vote saving, against a local redis-server dressed up as
// Upstash (tests/helpers/fake-upstash.ts). Never touches the real database.
// Skipped when redis-server isn't installed (as on GitHub's runners).
import { test, before, after, mock } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { hasRedis, startFakeUpstash } = await import('./helpers/fake-upstash.ts');
const skip = hasRedis() ? false : 'redis-server is not installed';

type Fake = Awaited<ReturnType<typeof startFakeUpstash>>;
let fake: Fake;
let store: typeof import('../app/lib/votestore.ts');

before(async () => {
  if (skip) return;
  fake = await startFakeUpstash();
  process.env.KV_REST_API_URL = fake.url;
  process.env.KV_REST_API_TOKEN = fake.token;
  delete process.env.SITE_ENV;
  delete process.env.VERCEL_ENV;
  store = await import('../app/lib/votestore.ts');
});

after(async () => {
  if (fake) await fake.stop();
});

const DAY = '2026-12-28';
let n = 0;
/** A fresh category for each test, so they don't share counts. */
const vote = (category: string, device: string, place = 'some-place', ip = '203.0.113.7', cap = 8) =>
  store.castVote({ round: '2026', day: DAY, category, place, device, ip, cap });
const tallyOf = (category: string) => store.tally('2026', category);
const voted = (category: string, device: string) => store.votedToday({ round: '2026', day: DAY, device, categories: [category] });
const fresh = () => `cat${++n}`;

test('a vote counts once, and a second vote from the same browser is refused', { skip }, async () => {
  const c = fresh();
  assert.equal(await vote(c, 'device-aaaa1111', 'tacos-a'), 'ok');
  assert.equal(await vote(c, 'device-aaaa1111', 'tacos-b'), 'already');
  assert.deepEqual(await tallyOf(c), { 'tacos-a': 1 });
  assert.deepEqual(await voted(c, 'device-aaaa1111'), { [c]: 'tacos-a' });
});

test('a refused repeat vote does not use up the network allowance', { skip }, async () => {
  const c = fresh();
  assert.equal(await vote(c, 'device-bbbb0001', 'p', '198.51.100.1', 2), 'ok');
  for (let i = 0; i < 5; i++) assert.equal(await vote(c, 'device-bbbb0001', 'p', '198.51.100.1', 2), 'already');
  assert.equal(await vote(c, 'device-bbbb0002', 'p', '198.51.100.1', 2), 'ok');
  assert.equal(await vote(c, 'device-bbbb0003', 'p', '198.51.100.1', 2), 'capped');
  assert.deepEqual(await tallyOf(c), { p: 2 });
});

test('if saving fails, nothing is half-saved and the voter can try again', { skip }, async () => {
  const c = fresh();
  // Fail whichever request would change the tally (the old code sent it on its own, last).
  fake.failWhen = (cmds) => (cmds.some((x) => x[0] === 'HINCRBY' || x[0] === 'EVAL') ? 'before' : false);
  await assert.rejects(vote(c, 'device-cccc1111', 'p'));
  fake.failWhen = null;
  assert.deepEqual(await voted(c, 'device-cccc1111'), {}, 'browser must not be marked as voted');
  assert.deepEqual(await tallyOf(c), {});
  assert.equal(await vote(c, 'device-cccc1111', 'p'), 'ok', 'retry is accepted, not "already voted"');
  assert.deepEqual(await tallyOf(c), { p: 1 });
});

test('if the answer is lost after saving, the vote still counts exactly once', { skip }, async () => {
  const c = fresh();
  fake.failWhen = (cmds) => (cmds.some((x) => x[0] === 'EVAL') ? 'after' : false);
  await assert.rejects(vote(c, 'device-dddd1111', 'p'));
  fake.failWhen = null;
  assert.equal(await vote(c, 'device-dddd1111', 'p'), 'already');
  assert.deepEqual(await tallyOf(c), { p: 1 });
});

test('if the tally step fails inside the save, the lock and network count are undone and the voter is asked to retry', { skip }, async () => {
  const c = fresh();
  const tallyKey = `rc:test:2026:tally:${c}`;
  // A tally key of the wrong type makes HINCRBY fail after the lock is already set.
  await fake.redis(['SET', tallyKey, 'not-a-hash']);
  assert.equal(await vote(c, 'device-ffff1111', 'p', '192.0.2.9', 1), 'retry');
  assert.deepEqual(await voted(c, 'device-ffff1111'), {}, 'browser must not be marked as voted');
  const netKeys = (await fake.redis(['KEYS', `rc:test:2026:net:${DAY}:${c}:*`])) as string[];
  for (const k of netKeys) assert.equal(Number(await fake.redis(['GET', k])), 0, 'network allowance given back');
  await fake.redis(['DEL', tallyKey]);
  // Cap of 1: the retry still fits, so the failed try did not use it up.
  assert.equal(await vote(c, 'device-ffff1111', 'p', '192.0.2.9', 1), 'ok');
  assert.deepEqual(await tallyOf(c), { p: 1 });
});

test('outside the live site, every key is written under rc:test', { skip }, async () => {
  const c = fresh();
  await vote(c, 'device-eeee1111', 'p');
  const keys = (await fake.redis(['KEYS', '*'])) as string[];
  assert.ok(keys.length > 0);
  for (const k of keys) assert.ok(k.startsWith('rc:test:'), k);
});

test('at midnight Jan 31 to Feb 1 (El Paso time) votes move to the February round and January is never touched', { skip }, async () => {
  const api = await import('../app/lib/vote-api.ts');
  const { RC_LIVE, nominees } = await import('../app/content/readers-choice.ts');
  const cat = RC_LIVE[0];
  const [a, b] = nominees(cat);
  const device = 'device-midnight-0001';
  let ballotId = '';
  const post = (place: string, round: string) =>
    api.votePost(
      new Request('https://elpaso.test/api/vote', {
        method: 'POST',
        headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.44' },
        body: JSON.stringify({ category: cat.slug, place, device, round, ballotId }),
      }),
    );
  const get = async () =>
    (await (await api.voteGet(new Request(`https://elpaso.test/api/vote?category=${cat.slug}&device=${device}`))).json()) as {
      phase: string;
      round: string;
      voted: Record<string, string>;
      standings: { total: number };
    };

  // Jan 31, 11:59 PM El Paso (MST, UTC-7) is Feb 1 06:59 UTC.
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-02-01T06:59:00Z') });
  try {
    assert.equal((await post(a.slug, '2027-01')).status, 200);
    assert.equal((await post(b.slug, '2027-01')).status, 409, 'one vote per category per day still holds');
    let g = await get();
    assert.equal(g.round, '2027-01');
    assert.equal(g.phase, 'open');
    assert.equal(g.voted[cat.slug], a.slug);
    const listed = (g as unknown as { nominees?: { slug: string; name: string }[] }).nominees;
    assert.ok(Array.isArray(listed) && listed.some((n) => n.slug === a.slug && n.name === a.name), 'GET lists this month\'s ballot, with each place\'s details');
    const janBefore = await fake.redis(['HGETALL', `rc:test:2027:tally:${cat.slug}`]);

    // One minute later it is Feb 1, 12:00 AM: a fresh round, so the same browser can vote again.
    mock.timers.setTime(Date.parse('2027-02-01T07:00:00Z'));
    g = await get();
    assert.equal(g.round, '2027-02');
    assert.equal(g.phase, 'open');
    assert.deepEqual(g.voted, {}, 'a new round starts with nobody marked as voted');
    assert.equal(g.standings.total, 0, 'February standings start from zero');
    ballotId = (g as unknown as { ballotId?: string }).ballotId ?? '';
    assert.match(ballotId, /^[0-9a-f]{40}$/, 'February sends the fingerprint of its saved list');
    assert.equal((await post(b.slug, '2027-02')).status, 200);
    assert.equal((await post(a.slug, '2027-02')).status, 409);

    assert.deepEqual(await fake.redis(['HGETALL', `rc:test:2027:tally:${cat.slug}`]), janBefore, 'January tally unchanged');
    assert.deepEqual(await store.tally('2027-02', cat.slug), { [b.slug]: 1 });
    assert.deepEqual(await store.tally('2027', cat.slug), { [a.slug]: 1 });
  } finally {
    mock.timers.reset();
  }
});

test('results: nothing for a month still open, then that month\'s final results once it closes', { skip }, async () => {
  const api = await import('../app/lib/vote-api.ts');
  const { RC_LIVE, nominees } = await import('../app/content/readers-choice.ts');
  const cat = RC_LIVE[1];
  const [a, b] = nominees(cat);
  // Made-up tallies, written straight to the test store: 30 votes in January, 4 in February.
  await fake.redis(['HSET', `rc:test:2027:tally:${cat.slug}`, a.slug, '18', b.slug, '12']);
  await fake.redis(['HSET', `rc:test:2027-02:tally:${cat.slug}`, b.slug, '4']);
  const get = async (q = '') => {
    const res = await api.voteResults(new Request(`https://elpaso.test/api/vote/results${q}`));
    return { status: res.status, body: (await res.json()) as any };
  };
  try {
    // Jan 31, 11:59 PM El Paso: January is still open.
    mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-02-01T06:59:00Z') });
    assert.deepEqual((await get()).body.rounds, []);
    let r = await get('?round=2027-01');
    assert.equal(r.body.closed, false);
    assert.equal(r.body.results, null, 'no standings leak out of an open month');

    // Feb 1, 12:00 AM: January's results are final and can be shown. February's cannot.
    mock.timers.setTime(Date.parse('2027-02-01T07:00:00Z'));
    assert.deepEqual((await get()).body.rounds.map((x: { id: string }) => x.id), ['2027-01']);
    r = await get('?round=2027-01');
    assert.equal(r.status, 200);
    const mine = r.body.results.find((x: { slug: string }) => x.slug === cat.slug);
    assert.equal(mine.named, true);
    assert.deepEqual(mine.winners.map((x: { slug: string }) => x.slug), [a.slug]);
    assert.equal(mine.total, 30);
    r = await get('?round=2027-02');
    assert.equal(r.body.closed, false);
    assert.equal(r.body.results, null);
    assert.equal((await get('?round=nope')).status, 404);
  } finally {
    mock.timers.reset();
  }
});

test('a ballot left open from January, or naming no month, is turned back on Feb 1 and counts nowhere', { skip }, async () => {
  const api = await import('../app/lib/vote-api.ts');
  const { RC_LIVE, nominees } = await import('../app/content/readers-choice.ts');
  const cat = RC_LIVE[2];
  const [a] = nominees(cat);
  const device = 'device-stale-tab-0001';
  const post = (body: Record<string, unknown>) =>
    api.votePost(
      new Request('https://elpaso.test/api/vote', {
        method: 'POST',
        headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.55' },
        body: JSON.stringify({ category: cat.slug, place: a.slug, device, ...body }),
      }),
    );
  const keys = async () => (await fake.redis(['KEYS', `rc:test:*:${cat.slug}*`])) as string[];
  try {
    // Feb 1, 8:00 AM El Paso. The tab was opened on Jan 31 and still says January.
    mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-02-01T15:00:00Z') });
    for (const [round, kind] of [
      ['2027-01', 'last month'],
      [undefined, 'no month'],
      ['', 'empty month'],
      ['2027-13', 'not a month'],
      ['2027-05', 'a month that has not started'],
      [202702, 'a number, not a month id'],
    ] as const) {
      const res = await post(round === undefined ? {} : { round });
      const body = (await res.json()) as { ok: boolean; roundChanged?: boolean; round?: string; error?: string };
      assert.equal(res.status, 409, kind);
      assert.equal(body.ok, false, kind);
      assert.equal(body.roundChanged, true, kind);
      assert.equal(body.round, '2027-02', `${kind}: tells the ballot the current month`);
      if (round === '2027-01') assert.match(body.error!, /January edition has closed.*February edition ballot/);
      else assert.match(body.error!, /out of date/);
    }
    assert.deepEqual(await keys(), [], 'nothing was written: no tally, no lock, no network count');
    // The reader picks again on the February ballot, and that vote counts once, in February.
    const g = (await (await api.voteGet(new Request(`https://elpaso.test/api/vote?category=${cat.slug}&device=${device}`))).json()) as { ballotId: string };
    assert.equal((await post({ round: '2027-02' })).status, 409, 'a vote without the list it loaded is turned back');
    assert.equal((await post({ round: '2027-02', ballotId: g.ballotId })).status, 200);
    assert.deepEqual(await store.tally('2027-02', cat.slug), { [a.slug]: 1 });
    assert.deepEqual(await store.tally('2027', cat.slug), {}, 'January untouched');
  } finally {
    mock.timers.reset();
  }
});
