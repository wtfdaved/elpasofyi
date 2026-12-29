// Readers' Choice ballot and rules. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { RC_LIVE, RC_CATEGORIES, RC_FIRST_OPENS, RC_FIRST_ROUND, nominees, rcPhase, rcRound, rcRules, rcClosedRounds, rcRoundById, rcResults, standings, voteProblem, ballotsFor } = await import(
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
  assert.equal(rcPhase('2026-12-01'), 'before');
  assert.equal(rcPhase(RC_FIRST_OPENS), 'open');
  assert.equal(rcPhase('2027-01-31'), 'open');
  assert.equal(rcPhase('2027-02-01'), 'open', 'a new round opens Feb 1, voting does not stop');
  assert.equal(rcPhase('2027-12-31'), 'open');
});

test('the January edition keeps its dates and its store key, so votes already cast stay put', () => {
  assert.equal(RC_FIRST_ROUND.id, '2027-01');
  assert.equal(RC_FIRST_ROUND.key, '2027');
  assert.equal(RC_FIRST_ROUND.opens, '2026-12-28');
  assert.equal(RC_FIRST_ROUND.closes, '2027-01-31');
  assert.equal(RC_FIRST_ROUND.label, 'January edition');
  assert.equal(RC_FIRST_ROUND.winnersWhen, 'the first week of February 2027');
  for (const d of ['2026-12-01', '2026-12-28', '2026-12-31', '2027-01-01', '2027-01-31']) assert.equal(rcRound(d).key, '2027', d);
});

test('monthly rounds: a fresh round every month, each with its own key', () => {
  const feb = rcRound('2027-02-01');
  assert.deepEqual(
    [feb.id, feb.key, feb.label, feb.opens, feb.closes, feb.winnersWhen],
    ['2027-02', '2027-02', 'February edition', '2027-02-01', '2027-02-28', 'the first week of March 2027'],
  );
  assert.equal(rcRound('2027-02-28').key, '2027-02');
  assert.equal(rcRound('2027-03-01').key, '2027-03');
  assert.equal(rcRound('2027-04-30').closes, '2027-04-30');
  const dec = rcRound('2027-12-15');
  assert.equal(dec.closes, '2027-12-31');
  assert.equal(dec.winnersWhen, 'the first week of January 2028');
  assert.equal(rcRound('2028-02-10').closes, '2028-02-29', 'leap year');
  // Every day from opening day through 2028 belongs to exactly the round its key says, and no two months share a key.
  const keys = new Set<string>();
  for (let t = Date.UTC(2026, 11, 28); t <= Date.UTC(2028, 11, 31); t += 86400000) {
    const day = new Date(t).toISOString().slice(0, 10);
    const r = rcRound(day);
    assert.ok(r.opens <= day && day <= r.closes, day);
    keys.add(r.key);
  }
  assert.equal(keys.size, 24);
});

test('the rules name the round, the next ballot and the year-end final', () => {
  const jan = rcRules(RC_FIRST_ROUND).join(' ');
  assert.match(jan, /This is the January edition/);
  assert.match(jan, /from December 28 through January 31, 2027/);
  assert.match(jan, /January winners are named the first week of February 2027/);
  assert.match(jan, /A fresh ballot opens February 1/);
  assert.match(jan, /year-end final/);
  const feb = rcRules(rcRound('2027-02-01')).join(' ');
  assert.match(feb, /This is the February edition/);
  assert.match(feb, /from February 1 through February 28, 2027/);
  assert.match(feb, /A fresh ballot opens March 1/);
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
  assert.equal(rcPhaseHere('2027-02-01', 'preview'), 'open');
  assert.equal(rcPhaseHere('2027-02-01', 'production'), 'open');
});

test('a month shows up in the results only after its voting has closed', () => {
  assert.deepEqual(rcClosedRounds('2026-12-29'), []);
  assert.deepEqual(rcClosedRounds('2027-01-31'), [], 'January is still open on its last day');
  assert.deepEqual(rcClosedRounds('2027-02-01').map((r) => r.id), ['2027-01']);
  assert.deepEqual(rcClosedRounds('2027-02-28').map((r) => r.id), ['2027-01']);
  assert.deepEqual(rcClosedRounds('2027-04-02').map((r) => r.id), ['2027-03', '2027-02', '2027-01'], 'newest first');
  assert.equal(rcRoundById('2027-01')?.key, '2027');
  assert.equal(rcRoundById('2027-02')?.key, '2027-02');
  assert.equal(rcRoundById('2026-12'), undefined, 'December 2026 is part of the January edition');
  assert.equal(rcRoundById('2027-13'), undefined);
  assert.equal(rcRoundById('../x'), undefined);
});

test('results name a winner only with enough votes', () => {
  const cat = RC_LIVE[0];
  const [a, b, c, d, e] = nominees(cat);
  const [win] = rcResults({ [cat.slug]: { [a.slug]: 20, [b.slug]: 10, [c.slug]: 5, [d.slug]: 2, [e.slug]: 1 } }, [cat]);
  assert.equal(win.named, true);
  assert.equal(win.tie, false);
  assert.deepEqual(win.winners.map((r) => r.slug), [a.slug]);
  assert.deepEqual(win.runnersUp.map((r) => r.slug), [b.slug, c.slug, d.slug], 'three runners-up, the fourth left off');
  const [few] = rcResults({ [cat.slug]: { [a.slug]: 24 } }, [cat]);
  assert.equal(few.named, false, 'under 25 votes names nobody');
  assert.deepEqual(few.winners, []);
  assert.deepEqual(few.runnersUp, []);
  assert.equal(few.total, 24);
});

test('every place tied for first is a winner, then up to three runners-up', () => {
  const cat = RC_LIVE.find((c) => nominees(c).length >= 8)!;
  const n = nominees(cat).map((p) => p.slug);
  for (const ways of [2, 3, 4]) {
    const t: Record<string, number> = {};
    n.slice(0, ways).forEach((s) => (t[s] = 10));
    t[n[ways]] = 6;
    t[n[ways + 1]] = 5;
    t[n[ways + 2]] = 4;
    t[n[ways + 3]] = 3;
    const [r] = rcResults({ [cat.slug]: t }, [cat]);
    assert.equal(r.named, true, `${ways}-way`);
    assert.equal(r.tie, true, `${ways}-way`);
    assert.deepEqual(r.winners.map((x) => x.slug).sort(), n.slice(0, ways).sort(), `${ways}-way: all tied places win`);
    assert.ok(r.winners.every((x) => x.votes === 10));
    assert.deepEqual(r.runnersUp.map((x) => x.slug), [n[ways], n[ways + 1], n[ways + 2]], `${ways}-way: runners-up are the next three`);
  }
  // A tie for second is not a tie for first.
  const [r] = rcResults({ [cat.slug]: { [n[0]]: 20, [n[1]]: 7, [n[2]]: 7 } }, [cat]);
  assert.equal(r.tie, false);
  assert.deepEqual(r.winners.map((x) => x.slug), [n[0]]);
  assert.equal(r.runnersUp.length, 2);
});
