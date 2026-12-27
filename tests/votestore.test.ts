// Readers' Choice vote saving, against a local redis-server dressed up as
// Upstash (tests/helpers/fake-upstash.ts). Never touches the real database.
// Skipped when redis-server isn't installed (as on GitHub's runners).
import { test, before, after } from 'node:test';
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
  store.castVote({ year: 2026, day: DAY, category, place, device, ip, cap });
const tallyOf = (category: string) => store.tally(2026, category);
const voted = (category: string, device: string) => store.votedToday({ year: 2026, day: DAY, device, categories: [category] });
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
