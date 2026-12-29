// Readers' Choice: each month's nominee list is fixed when voting opens, and
// votes, standings and results are counted against that saved list.
// Made-up tallies and a local fake store only. Run with `npm test`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const rb = await import('../app/lib/rc-ballot.ts');
const { RC_LIVE, nominees } = await import('../app/content/readers-choice.ts');
const { hasRedis, startFakeUpstash } = await import('./helpers/fake-upstash.ts');

test("January's saved ballot is exactly the list voting opened with", () => {
  const jan = rb.codeBallot('2027-01')!;
  assert.equal(jan.round, '2027-01');
  assert.equal(jan.savedOn, '2026-12-28');
  // The Eat list's nominees haven't changed since Dec 28, so today's list matches it.
  assert.deepEqual(
    jan.categories.map((c) => [c.slug, c.nominees.map((n) => n.slug)]),
    RC_LIVE.map((c) => [c.slug, nominees(c).map((p) => p.slug)]),
  );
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
      body: JSON.stringify({ category: 'tacos', place, device, round }),
    }));
  const get = async () => (await (await api.voteGet(new Request(`https://elpaso.test/api/vote?category=tacos&device=${device}`))).json()) as { round: string; nominees: { slug: string }[] };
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
