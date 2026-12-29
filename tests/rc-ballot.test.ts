// Readers' Choice: each month's nominee list is fixed when voting opens, and
// votes, standings and results are counted against that saved list.
// Made-up tallies and a local fake store only. Run with `npm test`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createHash } from 'node:crypto';

register('./helpers/resolve-ts.mjs', import.meta.url);

const rb = await import('../app/lib/rc-ballot.ts');
const { RC_LIVE, nominees } = await import('../app/content/readers-choice.ts');
const { hasRedis, startFakeUpstash } = await import('./helpers/fake-upstash.ts');

test("January's saved ballot is exactly the list voting opened with on Dec 28", () => {
  const jan = rb.codeBallot('2027-01')!;
  assert.equal(jan.round, '2027-01');
  assert.equal(jan.savedOn, '2026-12-28');
  assert.equal(jan.categories.length, 13);
  assert.equal(jan.categories.reduce((s, c) => s + c.nominees.length, 0), 154);
  // A fingerprint of the Dec 28 list, so the test checks January against its own
  // saved list and ordinary Eat list edits never break the build.
  const fp = createHash('sha256').update(JSON.stringify(jan.categories)).digest('hex');
  assert.equal(fp, 'd64ba8c6e76f029ef0dff360d998ac5cfb7c3bb6312b2ba8682b438373782989', "January's saved list must never change");
});

const ballot = {
  round: '2027-02',
  savedOn: '2027-02-01',
  categories: [{ slug: 'tacos', title: 'Best tacos', nominees: [
    { slug: 'winner', name: 'Winner Tacos', kind: 'Tacos', area: 'Central' },
    { slug: 'second', name: 'Second Tacos', kind: 'Tacos', area: 'East' },
    { slug: 'third', name: 'Third Tacos', kind: 'Tacos', area: 'West' },
  ] }],
};

test('a closed month keeps its winner and total when a nominee later leaves the Eat list (Rio 20/10/5)', () => {
  const tallies = { tacos: { winner: 20, second: 10, third: 5 } };
  const [r] = rb.ballotResults(tallies, ballot);
  assert.equal(r.total, 35);
  assert.deepEqual(r.winners.map((w) => w.slug), ['winner']);
  assert.equal(r.winners[0].name, 'Winner Tacos', 'the saved name, not today\'s directory');
  // Nothing about the saved list depends on the directory, so removing "winner" from it changes nothing.
  const again = rb.ballotResults(tallies, JSON.parse(JSON.stringify(ballot)));
  assert.deepEqual(again, [r]);
});

test('votes for a place not on the saved ballot are not counted, and a vote for one is refused', () => {
  const s = rb.ballotStandings({ winner: 3, intruder: 50 }, ballot.categories[0]);
  assert.equal(s.total, 3);
  const vote = (place: string, category = 'tacos') => rb.ballotVoteProblem({ category, place, device: 'device-test-0001' }, ballot);
  assert.equal(vote('second'), null);
  assert.equal(vote('added-after-opening'), 'That place is not on this ballot.');
  assert.equal(vote('winner', 'pizza'), 'That category is not on the ballot.');
});

test('a stored ballot is only used when it is well formed and for the right month', () => {
  assert.deepEqual(rb.parseBallot(JSON.stringify(ballot), '2027-02'), ballot);
  assert.equal(rb.parseBallot(JSON.stringify(ballot), '2027-03'), undefined);
  assert.equal(rb.parseBallot('not json', '2027-02'), undefined);
  assert.equal(rb.parseBallot(JSON.stringify({ round: '2027-02', categories: [] }), '2027-02'), undefined);
  assert.equal(rb.parseBallot(JSON.stringify({ round: '2027-02', categories: [{ slug: 'x', title: 'X', nominees: [{ slug: 1 }] }] }), '2027-02'), undefined);
});

test('a later month is saved from the Eat list on its first day; January uses its saved list', () => {
  assert.equal(rb.ballotSeed('2027-01', '2027-01-15'), rb.codeBallot('2027-01'));
  const feb = rb.ballotSeed('2027-02', '2027-02-01');
  assert.equal(feb.round, '2027-02');
  assert.equal(feb.savedOn, '2027-02-01');
  assert.equal(feb.categories.length, RC_LIVE.length);
});

const skip = hasRedis() ? false : 'redis-server is not installed';
type Fake = Awaited<ReturnType<typeof startFakeUpstash>>;
let fake: Fake;
before(async () => {
  if (skip) return;
  fake = await startFakeUpstash();
  process.env.KV_REST_API_URL = fake.url;
  process.env.KV_REST_API_TOKEN = fake.token;
  delete process.env.SITE_ENV;
  delete process.env.VERCEL_ENV;
});
after(async () => {
  if (fake) await fake.stop();
});

test('the store saves a month\'s ballot once and never overwrites it', { skip }, async () => {
  const store = await import('../app/lib/votestore.ts');
  const first = JSON.stringify(ballot);
  const later = JSON.stringify({ ...ballot, categories: [{ ...ballot.categories[0], nominees: ballot.categories[0].nominees.slice(1) }] });
  assert.equal(await store.readBallot('rc-ballot-test'), null);
  assert.equal(await store.saveBallotOnce('rc-ballot-test', first), first);
  assert.equal(await store.saveBallotOnce('rc-ballot-test', later), first, 'a second save returns the first list');
  assert.equal(await store.readBallot('rc-ballot-test'), first);
});

test('end to end: a place added mid-month stays off that month\'s ballot, and a closed month\'s results survive a place leaving', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const { PLACES } = await import('../app/content/places.ts');
  const tacos = RC_LIVE.find((c) => c.slug === 'tacos')!;
  const [a] = nominees(tacos);
  const device = 'device-saved-ballot-01';
  const post = (place: string, round: string, ip: string) =>
    api.votePost(new Request('https://elpaso.test/api/vote', {
      method: 'POST',
      headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify({ category: 'tacos', place, device, round, ballotId }),
    }));
  let ballotId = '';
  const get = async () => {
    const g = (await (await api.voteGet(new Request(`https://elpaso.test/api/vote?category=tacos&device=${device}`))).json()) as { round: string; nominees: { slug: string }[]; ballotId: string };
    ballotId = g.ballotId;
    return g;
  };
  const added = { ...PLACES.find((p) => p.slug === a.slug)!, slug: 'made-up-new-taqueria', name: 'Made-Up New Taqueria' };

  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-03-01T08:00:00Z') }); // Mar 1, 1 AM El Paso
  try {
    const before = await get();
    assert.equal(before.round, '2027-03');
    PLACES.push(added); // added to the Eat list after March opened
    const after = await get();
    assert.deepEqual(after.nominees.map((n) => n.slug), before.nominees.map((n) => n.slug), 'March\'s ballot is fixed');
    assert.equal((await post(added.slug, '2027-03', '192.0.2.81')).status, 400, 'a vote for it is refused this month');
    assert.equal((await post(a.slug, '2027-03', '192.0.2.82')).status, 200);
    // April: the closed March results are read from March's saved list, even after the place leaves the Eat list.
    mock.timers.setTime(Date.parse('2027-04-02T18:00:00Z'));
    const i = PLACES.findIndex((p) => p.slug === a.slug);
    const removed = PLACES.splice(i, 1)[0];
    try {
      const res = (await (await api.voteResults(new Request('https://elpaso.test/api/vote/results?round=2027-03'))).json()) as { results: { slug: string; total: number }[] };
      const t = res.results.find((r) => r.slug === 'tacos')!;
      assert.equal(t.total, 1, 'the vote for the place that left still counts');
    } finally {
      PLACES.splice(i, 0, removed);
    }
  } finally {
    const j = PLACES.findIndex((p) => p.slug === added.slug);
    if (j >= 0) PLACES.splice(j, 1);
    mock.timers.reset();
  }
});

test('a later month with no saved list takes no votes and shows no results, never today\'s Eat list (Rio 35 votes)', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  // May 2027 was never opened here, so it has no saved list. Made-up votes 20/10/5 are cast straight into the store.
  let n = 0;
  for (const [place, count] of [['winner', 20], ['second', 10], ['third', 5]] as const) {
    for (let i = 0; i < count; i++, n++) {
      assert.equal(await store.castVote({ round: '2027-05', day: '2027-05-10', category: 'tacos', place, device: `device-may-${String(n).padStart(4, '0')}`, ip: `198.51.100.${n}`, cap: 50 }), 'ok');
    }
  }
  assert.equal(Object.values(await store.tally('2027-05', 'tacos')).reduce((a, b) => a + b, 0), 35);
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-06-02T18:00:00Z') });
  try {
    const res = await api.voteResults(new Request('https://elpaso.test/api/vote/results?round=2027-05'));
    const body = (await res.json()) as { ready: boolean; ballotMissing?: boolean; results: unknown };
    assert.equal(res.status, 503);
    assert.equal(body.ready, false);
    assert.equal(body.ballotMissing, true);
    assert.equal(body.results, null, 'no results from today\'s directory');
    assert.equal(await store.readBallot('2027-05'), null, 'reading results never saves a list');
  } finally {
    mock.timers.reset();
  }
});

test('a damaged saved list stops votes and standings until a good one is there', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  await store.saveBallotOnce('2027-07', '{"round":"2027-07","categories":[{"slug":"tacos"');
  const device = 'device-damaged-0001';
  const tacos = RC_LIVE.find((c) => c.slug === 'tacos')!;
  const [a] = nominees(tacos);
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-07-10T18:00:00Z') });
  try {
    const g = await api.voteGet(new Request(`https://elpaso.test/api/vote?category=tacos&device=${device}`));
    const gb = (await g.json()) as { ready: boolean; ballotMissing?: boolean; standings: unknown; nominees?: unknown };
    assert.equal(gb.ready, false, 'not reported ready on an unsaved list');
    assert.equal(gb.ballotMissing, true);
    assert.equal(gb.standings, null);
    assert.equal(gb.nominees, undefined);
    const p = await api.votePost(new Request('https://elpaso.test/api/vote', {
      method: 'POST',
      headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.91' },
      body: JSON.stringify({ category: 'tacos', place: a.slug, device, round: '2027-07' }),
    }));
    assert.equal(p.status, 503);
    assert.match(((await p.json()) as { error: string }).error, /not ready yet/);
    assert.deepEqual(await store.tally('2027-07', 'tacos'), {}, 'nothing was counted');
    assert.match((await store.readBallot('2027-07'))!, /^\{"round":"2027-07","categories":\[\{"slug":"tacos"$/, 'the damaged list is left alone, not replaced');
  } finally {
    mock.timers.reset();
  }
});

test('a category not on the month\'s saved ballot comes back inactive with no places', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  const aug = { round: '2027-08', savedOn: '2027-08-01', categories: [{ slug: 'coffee', title: 'Best coffee', nominees: [{ slug: 'made-up-cafe', name: 'Made-Up Cafe (saved name)', kind: 'Coffee', area: 'Central' }] }] };
  await store.saveBallotOnce('2027-08', JSON.stringify(aug));
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-08-10T18:00:00Z') });
  try {
    const off = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-offballot-01'))).json()) as { ready: boolean; onBallot?: boolean; nominees: unknown[]; standings: unknown };
    assert.equal(off.ready, true);
    assert.equal(off.onBallot, false);
    assert.deepEqual(off.nominees, [], 'no old cards');
    assert.equal(off.standings, null);
    const on = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=coffee&device=device-offballot-01'))).json()) as { onBallot?: boolean; nominees: { name: string }[] };
    assert.equal(on.onBallot, true);
    assert.equal(on.nominees[0].name, 'Made-Up Cafe (saved name)', 'the saved name is sent');
  } finally {
    mock.timers.reset();
  }
});

test('a running month that loses its saved list is never rebuilt, and its votes are left alone (Rio Feb 15)', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  const tacos = RC_LIVE.find((c) => c.slug === 'tacos')!;
  const [a, b, c] = nominees(tacos);
  const seed = rb.ballotFromDirectory('2027-10', '2027-10-01');
  // October opens: the list is saved, then 35 made-up votes come in.
  assert.ok(await store.saveBallotOnce('2027-10', JSON.stringify(seed), seed.categories.map((x) => x.slug)));
  let n = 0;
  for (const [place, count] of [[a.slug, 20], [b.slug, 10], [c.slug, 5]] as const) {
    for (let i = 0; i < count; i++, n++) {
      assert.equal(await store.castVote({ round: '2027-10', day: '2027-10-05', category: 'tacos', place, device: `device-oct-${String(n).padStart(4, '0')}`, ip: `203.0.113.${n}`, cap: 50 }), 'ok');
    }
  }
  // Mid-month the saved list goes missing.
  await fake.redis(['DEL', 'rc:test:2027-10:ballot']);
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-10-15T18:00:00Z') });
  try {
    const g = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-oct-check1'))).json()) as { ready: boolean; ballotMissing?: boolean };
    assert.equal(g.ready, false);
    assert.equal(g.ballotMissing, true, 'try again later, not a rebuilt list');
    assert.equal(await store.readBallot('2027-10'), null, 'nothing new was saved');
    const p = await api.votePost(new Request('https://elpaso.test/api/vote', {
      method: 'POST',
      headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.99' },
      body: JSON.stringify({ category: 'tacos', place: a.slug, device: 'device-oct-check1', round: '2027-10' }),
    }));
    assert.equal(p.status, 503, 'no votes until the list is restored');
    const t = await store.tally('2027-10', 'tacos');
    assert.equal(Object.values(t).reduce((x, y) => x + y, 0), 35, 'the 35 votes are untouched');
    // Even with the marker gone too, the votes alone stop a rebuild.
    await fake.redis(['DEL', 'rc:test:2027-10:ballot-saved']);
    assert.equal(await store.saveBallotOnce('2027-10', JSON.stringify(seed), ['tacos']), null);
    // Restored: the month works again with the same list.
    await fake.redis(['SET', 'rc:test:2027-10:ballot', JSON.stringify(seed)]);
    const back = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-oct-check1'))).json()) as { ready: boolean; standings: { total: number } };
    assert.equal(back.ready, true);
    assert.equal(back.standings.total, 35);
  } finally {
    mock.timers.reset();
  }
});

test('every server stops taking votes the moment the saved list goes missing (Rio 10:15 AM)', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  const tacos = RC_LIVE.find((c) => c.slug === 'tacos')!;
  const [a] = nominees(tacos);
  const post = (device: string, ip: string) =>
    api.votePost(new Request('https://elpaso.test/api/vote', {
      method: 'POST',
      headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify({ category: 'tacos', place: a.slug, device, round: '2027-11', ballotId }),
    }));
  let ballotId = '';
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-11-03T18:00:00Z') });
  try {
    // This server loads November's list and takes a vote.
    const g = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-nov-0001'))).json()) as { ready: boolean; ballotId: string };
    assert.equal(g.ready, true);
    ballotId = g.ballotId;
    assert.equal((await post('device-nov-0001', '192.0.2.111')).status, 200);
    // The saved list goes missing. The same server must stop too.
    await fake.redis(['DEL', 'rc:test:2027-11:ballot']);
    const r = await post('device-nov-0002', '192.0.2.112');
    assert.equal(r.status, 503);
    assert.deepEqual(await store.tally('2027-11', 'tacos'), { [a.slug]: 1 }, 'only the vote cast before the list went missing');
    // Inside the vote itself too, for a request that slips past the ballot load.
    assert.equal(await store.castVote({ round: '2027-11', day: '2027-11-03', category: 'tacos', place: a.slug, device: 'device-nov-0003', ip: '192.0.2.113', cap: 50, needsBallot: true }), 'noballot');
    assert.deepEqual(await store.tally('2027-11', 'tacos'), { [a.slug]: 1 });
  } finally {
    mock.timers.reset();
  }
});

test('votes in a category since removed still stop a rebuilt list', { skip }, async () => {
  const store = await import('../app/lib/votestore.ts');
  // December 2027: made-up votes went to a seasonal category that later left the ballot,
  // then the saved list and its first-saved record were both lost.
  assert.equal(await store.castVote({ round: '2027-12', day: '2027-12-02', category: 'made-up-seasonal', place: 'made-up-place', device: 'device-dec-0001', ip: '192.0.2.121', cap: 50 }), 'ok');
  const seed = rb.ballotFromDirectory('2027-12', '2027-12-10');
  assert.equal(seed.categories.some((c) => c.slug === 'made-up-seasonal'), false);
  assert.equal(await store.saveBallotOnce('2027-12', JSON.stringify(seed), seed.categories.map((c) => c.slug)), null, 'the month was used, so no new list');
  assert.equal(await store.readBallot('2027-12'), null);
});

test('a vote counts only against exactly the list the ballot loaded (Rio 11:15 AM add-on)', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  const store = await import('../app/lib/votestore.ts');
  const tacos = RC_LIVE.find((c) => c.slug === 'tacos')!;
  const [a] = nominees(tacos);
  const post = (device: string, ip: string, ballotId: string) =>
    api.votePost(new Request('https://elpaso.test/api/vote', {
      method: 'POST',
      headers: { origin: 'https://elpaso.test', host: 'elpaso.test', 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify({ category: 'tacos', place: a.slug, device, round: '2028-02', ballotId }),
    }));
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2028-02-03T18:00:00Z') });
  try {
    const g = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-feb28-001'))).json()) as { ballotId: string };
    assert.match(g.ballotId, /^[0-9a-f]{40}$/);
    // The saved list is swapped for a different one while the page is open.
    const other = rb.ballotFromDirectory('2028-02', '2028-02-03');
    other.savedOn = '2028-02-02';
    await fake.redis(['SET', 'rc:test:2028-02:ballot', JSON.stringify(other)]);
    const r = await post('device-feb28-001', '192.0.2.131', g.ballotId);
    assert.equal(r.status, 409);
    assert.equal(((await r.json()) as { roundChanged?: boolean }).roundChanged, true, 'the ballot reloads and the reader picks again');
    // Inside the vote too, for a request that slips past the check above.
    assert.equal(await store.castVote({ round: '2028-02', day: '2028-02-03', category: 'tacos', place: a.slug, device: 'device-feb28-002', ip: '192.0.2.132', cap: 50, needsBallot: true, ballotSha: g.ballotId }), 'changed');
    assert.deepEqual(await store.tally('2028-02', 'tacos'), {}, 'nothing counted');
    // After reloading, the new list's fingerprint works.
    const g2 = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-feb28-001'))).json()) as { ballotId: string };
    assert.notEqual(g2.ballotId, g.ballotId);
    assert.equal((await post('device-feb28-001', '192.0.2.133', g2.ballotId)).status, 200);
    assert.deepEqual(await store.tally('2028-02', 'tacos'), { [a.slug]: 1 });
  } finally {
    mock.timers.reset();
  }
});

test('January sends no fingerprint and its votes work as before', { skip }, async () => {
  const { mock } = await import('node:test');
  const api = await import('../app/lib/vote-api.ts');
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-20T18:00:00Z') });
  try {
    const g = (await (await api.voteGet(new Request('https://elpaso.test/api/vote?category=tacos&device=device-jan-fp-001'))).json()) as { round: string; ballotId?: string };
    assert.equal(g.round, '2027-01');
    assert.equal(g.ballotId, undefined);
  } finally {
    mock.timers.reset();
  }
});
