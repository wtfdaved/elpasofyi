// Live reports on a page left open (Rio's Dec 29 8:15 AM check): newer data
// wins, an expired report hides, a failed load is tried again, and every card
// on a page shares one request. Made-up reports and a fake clock only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { LiveSource, isNewer, RETURN_RETRY_MS } = await import('../app/lib/live-source.ts');
const { MAX_AGE } = await import('../app/lib/freshness.ts');

const MIN = 60_000;
const T0 = Date.parse('2026-12-29T15:00:00Z');
const at = (ms: number) => new Date(ms).toISOString();

function setup(maxAgeMs = MAX_AGE.border, refreshMs = 5 * MIN) {
  let now = T0;
  const calls: string[] = [];
  let answers: unknown[] = [];
  const src = new LiveSource<{ fetchedAt?: string; n: number }>('/api/border', {
    maxAgeMs,
    refreshMs,
    pick: (j) => {
      const r = j as { ok?: boolean; fetchedAt?: string; n: number } | null;
      return r?.ok ? r : null;
    },
    now: () => now,
    fetcher: async (url) => {
      calls.push(url);
      return answers.shift() ?? null;
    },
  });
  return {
    src,
    calls,
    answer: (...a: unknown[]) => (answers = a),
    tick: (ms: number) => (now += ms),
    now: () => now,
  };
}

test('a newer report is never replaced by an older one', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0), n: 2 });
  await s.src.load();
  assert.equal(s.src.get().report?.n, 2);
  s.tick(6 * MIN);
  s.answer({ ok: true, fetchedAt: at(T0 - 3 * MIN), n: 1 }); // a slow or cached older answer
  await s.src.load();
  assert.equal(s.src.get().report?.n, 2, 'the older answer is ignored');
  s.src.offer({ fetchedAt: at(T0 - 10 * MIN), n: 0 }); // the copy built into the page
  assert.equal(s.src.get().report?.n, 2);
  s.answer({ ok: true, fetchedAt: at(s.now()), n: 3 });
  await s.src.load();
  assert.equal(s.src.get().report?.n, 3, 'the newer one wins');
  assert.equal(isNewer({ fetchedAt: at(T0) }, { fetchedAt: at(T0 - 1) }, MAX_AGE.border, T0), false);
});

test('a report hides once it is past its 30 minutes, even with nothing new loading', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0), n: 1 });
  await s.src.load();
  s.tick(29 * MIN);
  assert.equal(s.src.get().status, 'ready');
  s.tick(2 * MIN);
  assert.deepEqual(s.src.get(), { report: null, status: 'failed' });
});

test('a failed load is tried again when the reader comes back to the tab', async () => {
  const s = setup();
  s.answer(null); // first load fails
  await s.src.load();
  assert.equal(s.src.get().status, 'failed');
  s.tick(RETURN_RETRY_MS - 1);
  assert.equal(s.src.check(true), null, 'not straight away');
  s.tick(1);
  s.answer({ ok: true, fetchedAt: at(s.now()), n: 1 });
  await s.src.check(true);
  assert.equal(s.calls.length, 2);
  assert.equal(s.src.get().status, 'ready');
});

test('an open page checks every minute but only calls once the report is due', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0), n: 1 });
  await s.src.check();
  for (let i = 0; i < 4; i++) {
    s.tick(MIN);
    assert.equal(s.src.check(), null, `minute ${i + 1}: no call`);
  }
  s.tick(MIN);
  s.answer({ ok: true, fetchedAt: at(s.now()), n: 2 });
  await s.src.check();
  assert.equal(s.calls.length, 2, 'one more call after 5 minutes');
  assert.equal(s.src.get().report?.n, 2);
  // While nothing loads, the minute check tries again only every 5 minutes.
  s.tick(40 * MIN);
  s.answer();
  await s.src.check();
  assert.equal(s.src.get().status, 'failed');
  const n = s.calls.length;
  for (let i = 0; i < 4; i++) {
    s.tick(MIN);
    s.src.check();
  }
  assert.equal(s.calls.length, n, 'no hammering while the source is down');
});

test('cards on one page share one request', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0), n: 1 });
  const a = s.src.check();
  const b = s.src.check();
  const c = s.src.load();
  assert.equal(a, b);
  assert.equal(a, c);
  await a;
  assert.equal(s.calls.length, 1);
});

test('a report from the future or with no time is never shown, and the age limits stay as they were', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0 + 10 * MIN), n: 9 });
  await s.src.load();
  assert.equal(s.src.get().report, null);
  s.tick(RETURN_RETRY_MS);
  s.answer({ ok: true, n: 8 });
  await s.src.check(true);
  assert.equal(s.src.get().report, null);
  assert.equal(MAX_AGE.border, 30 * MIN);
  assert.equal(MAX_AGE.weather, 120 * MIN);
});

test('a due refresh that fails or brings back old data waits the normal gap before trying again (Rio: 3 calls in 3 minutes)', async () => {
  const s = setup();
  s.answer({ ok: true, fetchedAt: at(T0), n: 1 });
  await s.src.check();
  s.tick(5 * MIN);
  s.answer(null); // the due refresh fails
  await s.src.check();
  assert.equal(s.calls.length, 2);
  assert.equal(s.src.get().report?.n, 1, 'the report on screen stays while it is fresh');
  for (let i = 0; i < 4; i++) {
    s.tick(MIN);
    s.src.check();
  }
  assert.equal(s.calls.length, 2, 'no call each minute after a failed refresh');
  s.tick(MIN);
  s.answer({ ok: true, fetchedAt: at(T0), n: 1 }); // a cached answer, no newer
  await s.src.check();
  assert.equal(s.calls.length, 3, 'next try after the normal 5-minute gap');
  for (let i = 0; i < 4; i++) {
    s.tick(MIN);
    s.src.check();
  }
  assert.equal(s.calls.length, 3, 'old data also waits the normal gap');
  s.tick(RETURN_RETRY_MS); // reader comes back to the tab
  s.answer({ ok: true, fetchedAt: at(s.now()), n: 2 });
  await s.src.check(true);
  assert.equal(s.calls.length, 4, 'coming back to the tab may try sooner');
  assert.equal(s.src.get().report?.n, 2);
});

test('a request that hangs is dropped, so the page can try again', async () => {
  let calls = 0;
  const src = new LiveSource<{ fetchedAt?: string }>('/api/weather', {
    maxAgeMs: MAX_AGE.weather,
    refreshMs: 10 * MIN,
    timeoutMs: 20,
    pick: (j) => (j as { ok?: boolean; fetchedAt?: string } | null)?.ok ? (j as { fetchedAt?: string }) : null,
    fetcher: () => {
      calls++;
      return calls === 1 ? new Promise(() => {}) : Promise.resolve({ ok: true, fetchedAt: new Date().toISOString() });
    },
  });
  await src.load(); // never answers, dropped after 20 ms
  assert.equal(src.get().status, 'failed');
  await src.load();
  assert.equal(calls, 2);
  assert.equal(src.get().status, 'ready');
});
