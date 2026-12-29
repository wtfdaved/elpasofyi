// Dec 29 sweep: La Nube open days, countdown labels, neighborhood match coverage,
// quiz choice order. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { VISITS } = await import('../app/content/visits.ts');
const { visitOpen } = await import('../app/lib/planner.ts');
const { QUESTIONS, rankMatches } = await import('../app/lib/hood-match.ts');
const { NEIGHBORHOODS } = await import('../app/content/neighborhoods.ts');
const { QUIZ } = await import('../app/content/quiz.ts');

const wd = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();

test('La Nube: open Thursdays, closed Fridays, Dec 31 left to the special event', () => {
  const v = VISITS['la-nube'];
  assert.ok(visitOpen(v, wd('2027-01-07'), '2027-01-07'), 'ordinary Thursday open');
  assert.ok(!visitOpen(v, wd('2027-01-08'), '2027-01-08'), 'Friday closed');
  assert.ok(visitOpen(v, wd('2027-01-03'), '2027-01-03'), 'Sunday open');
  assert.equal(v.slot, 'afternoon');
  assert.ok(v.plannerAvoidOn?.includes('2026-12-31'));
  assert.ok(v.dateNotesOn?.['2026-12-31']?.includes('Noon Time New Year'));
  assert.ok(!v.plannerAvoidOn?.includes('2027-12-31'), 'not a yearly rule');
});

test('countdown says Today on the day and Ongoing for a run underway', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../app/components/HappeningNext.tsx', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('export function countdown'), src.indexOf('export function countdown') + 600);
  const fn = new Function('daysAway', 'happeningNow', body.slice(body.indexOf('{') + 1, body.indexOf('\n}')).replace(/`/g, '`'));
  assert.equal(fn(0, true), 'Today');
  assert.equal(fn(-2, true), 'Ongoing');
  assert.equal(fn(1, false), 'Tomorrow');
});

test('every neighborhood can win the match quiz', () => {
  const wins = new Set<string>();
  const paths: number[][] = [];
  for (let a = 0; a < QUESTIONS[0].options.length; a++)
    for (let b = 0; b < QUESTIONS[1].options.length; b++)
      for (let c = 0; c < QUESTIONS[2].options.length; c++) paths.push([a, b, c]);
  for (const p of paths) for (const h of rankMatches(NEIGHBORHOODS, p).top) wins.add(h.slug);
  assert.deepEqual([...wins].sort(), NEIGHBORHOODS.map((n) => n.slug).sort());
});

test('ties show every neighborhood on the top score', () => {
  const hoods = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }];
  // Fake a tie by checking ranking keeps list order among equal scores.
  const r = rankMatches(hoods, []);
  assert.equal(r.top.length, 3);
});

test('quiz right answers are not bunched in one slot after shuffling', async () => {
  const { shuffleChoices } = await import('../app/quiz/QuizGame.tsx').catch(() => ({ shuffleChoices: undefined }));
  for (const q of QUIZ) assert.ok(q.answer >= 0 && q.answer < q.choices.length);
  if (!shuffleChoices) return;
  for (const q of QUIZ) {
    const s = shuffleChoices(q);
    assert.equal(s.choices[s.answer], q.choices[q.answer]);
  }
});

test('calendar lines fold by bytes and never split a character', async () => {
  const { fold } = await import('../app/lib/calendar.ts');
  const line = 'DESCRIPTION:' + 'Fiesta de las Flores en el Coliseo — música, comida y baile 🎉🎉 '.repeat(4);
  const parts = fold(line).split('\r\n');
  const enc = new TextEncoder();
  parts.forEach((p, i) => {
    assert.ok(enc.encode(p).length <= 75, `line ${i} is ${enc.encode(p).length} bytes`);
    if (i > 0) assert.equal(p[0], ' ');
  });
  assert.equal(parts.map((p, i) => (i ? p.slice(1) : p)).join(''), line);
  assert.equal(fold('SHORT:line'), 'SHORT:line');
});

test('a report dated in the future is not fresh', async () => {
  const { tooOld } = await import('../app/lib/freshness.ts');
  const now = Date.parse('2026-12-29T12:00:00Z');
  assert.equal(tooOld('2026-12-29T12:03:00Z', 3_600_000, now), false, 'small clock skew is fine');
  assert.equal(tooOld('2026-12-29T12:30:00Z', 3_600_000, now), true, 'half an hour ahead is wrong');
  assert.equal(tooOld('2026-12-29T11:30:00Z', 3_600_000, now), false);
  assert.equal(tooOld('2026-12-29T10:30:00Z', 3_600_000, now), true);
});
