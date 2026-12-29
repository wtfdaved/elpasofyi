// Live weather and border waits: an old copy baked into a page is never shown as current. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MAX_AGE, tooOld } from '../app/lib/freshness.ts';

const now = Date.parse('2026-12-27T21:00:00Z');
const ago = (ms: number) => new Date(now - ms).toISOString();

test('a fresh copy is kept, an old one is not', () => {
  assert.equal(tooOld(ago(5 * 60 * 1000), MAX_AGE.border, now), false);
  assert.equal(tooOld(ago(31 * 60 * 1000), MAX_AGE.border, now), true);
  assert.equal(tooOld(ago(60 * 60 * 1000), MAX_AGE.weather, now), false);
  // The Cloudflare build is made once a day, so its baked-in numbers can be a day old.
  assert.equal(tooOld(ago(20 * 60 * 60 * 1000), MAX_AGE.weather, now), true);
});

test('a copy with no time or a broken time counts as old', () => {
  assert.equal(tooOld(undefined, MAX_AGE.weather, now), true);
  assert.equal(tooOld('not a date', MAX_AGE.weather, now), true);
});

test('on Cloudflare only the /api addresses run as functions', () => {
  // No middleware at the top of functions/, or every page view would be a function call.
  assert.equal(existsSync('functions/_middleware.ts'), false);
  assert.equal(existsSync('functions/api/_middleware.ts'), true);
  const build = readFileSync('scripts/build-static.mjs', 'utf8');
  assert.match(build, /_routes\.json/);
  assert.match(build, /include: \['\/api\/\*'\]/);
});

test('all nine data calls still have a Cloudflare function', () => {
  for (const f of [
    'vote',
    'vote/status',
    'vote/results',
    'weather',
    'weather/full',
    'border',
    'border/full',
    'newsletter',
    'newsletter/status',
  ]) {
    assert.ok(existsSync(`functions/api/${f}.ts`), f);
  }
});
