// Readers' Choice ballot and rules. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { RC_LIVE, RC_CATEGORIES, RC_OPENS, RC_CLOSES, nominees, rcPhase, standings, voteProblem, ballotsFor } = await import(
  '../app/content/readers-choice.ts'
);
const { PLACES } = await import('../app/content/places.ts');
const { SPONSORS } = await import('../app/content/sponsors.ts');

test('every live category has at least three nominees and a unique slug', () => {
  assert.ok(RC_LIVE.length >= 10);
  const slugs = RC_CATEGORIES.map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const c of RC_LIVE) assert.ok(nominees(c).length >= 3, c.slug);
});

test('no chain is on any ballot, and every nominee is on the Eat list', () => {
  const listed = new Set(PLACES.map((p) => p.slug));
  for (const c of RC_LIVE) {
    for (const p of nominees(c)) {
      assert.ok(listed.has(p.slug));
      assert.ok(!p.tags.some((t) => t.toLowerCase() === 'chain'), `${p.name} in ${c.slug}`);
    }
  }
});

test('ballots are A to Z, so no nominee gets a better spot', () => {
  for (const c of RC_LIVE) {
    const names = nominees(c).map((p) => p.name);
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    assert.deepEqual(names, sorted);
  }
});

test('sponsors are not part of the ballot logic', () => {
  // The ballot is built only from places.ts. A sponsor name that is not a listed place never appears.
  for (const s of SPONSORS) {
    const onList = PLACES.some((p) => p.name === s.name);
    if (!onList) for (const c of RC_LIVE) assert.ok(!nominees(c).some((p) => p.name === s.name));
  }
});

test('voting window', () => {
  assert.ok(RC_OPENS <= RC_CLOSES);
  assert.equal(rcPhase('2026-12-01'), 'before');
  assert.equal(rcPhase(RC_OPENS), 'open');
  assert.equal(rcPhase(RC_CLOSES), 'open');
  assert.equal(rcPhase('2027-02-01'), 'closed');
});

test('a vote must name a real category, a place on that ballot and a sane browser id', () => {
  const cat = RC_LIVE[0];
  const place = nominees(cat)[0].slug;
  const device = 'abcdef12-3456-7890';
  assert.equal(voteProblem({ category: cat.slug, place, device }), null);
  assert.ok(voteProblem({ category: 'nope', place, device }));
  assert.ok(voteProblem({ category: cat.slug, place: 'not-a-place', device }));
  assert.ok(voteProblem({ category: cat.slug, place, device: 'x' }));
  assert.ok(voteProblem({ category: cat.slug, place, device, website: 'spam.example' }));
  assert.ok(voteProblem(null));
});

test('standings drop places that are not on the ballot and sort by votes', () => {
  const cat = RC_LIVE[0];
  const [a, b] = nominees(cat);
  const s = standings({ [a.slug]: 3, [b.slug]: 9, 'someone-else': 50 }, cat);
  assert.equal(s.total, 12);
  assert.equal(s.rows[0].slug, b.slug);
  assert.equal(s.rows[0].share, 75);
  assert.equal(s.rows.length, 2);
});

test('a nominee knows which ballots it is on', () => {
  const cat = RC_LIVE[0];
  const p = nominees(cat)[0];
  assert.ok(ballotsFor(p.slug).some((c) => c.slug === cat.slug));
});

test('previews can vote before opening day, the live site cannot', async () => {
  const { rcPhaseHere } = await import('../app/content/readers-choice.ts');
  assert.equal(rcPhaseHere('2026-12-01', 'preview'), 'open');
  assert.equal(rcPhaseHere('2026-12-01', 'production'), 'before');
  assert.equal(rcPhaseHere('2027-02-01', 'preview'), 'closed');
});
