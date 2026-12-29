// Today, Sports and This Weekend pick the El Paso day when read (Rio's Dec 29
// 11:15 AM check): a tab left open across midnight, or a visit before the
// nightly rebuild, shows the new day. Uses the site's own content.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const dv = await import('../app/lib/day-variants.ts');
const dp = await import('../app/lib/day-pages.ts');
const { VISITS } = await import('../app/content/visits.ts');
const { visitOpen } = await import('../app/lib/planner.ts');

const slugs = (list: { event: { slug: string } }[]) => list.map((e) => e.event.slug);

/** A page built on `buildDay`, read on `readDay` in a tab left open: the day it shows. */
function shown(buildDay: string, readDay: string | null) {
  const { byDay, keys } = dv.groupDays(dv.servedDays(buildDay), (d) => d);
  const { key, stale } = dv.pickDay(readDay, byDay, buildDay);
  return { day: keys.find((k) => k.key === key)!.day, stale };
}

test('each page is built for the build day and the next two El Paso days', () => {
  assert.deepEqual(dv.servedDays('2026-12-30'), ['2026-12-30', '2026-12-31', '2027-01-01']);
  assert.deepEqual(dv.servedDays('2026-12-31'), ['2026-12-31', '2027-01-01', '2027-01-02']);
  // Days with the same content share one copy.
  const g = dv.groupDays(['a', 'b', 'c'], (d) => (d === 'c' ? 'x' : 'y'));
  assert.deepEqual(g.byDay, { a: 'v0', b: 'v0', c: 'v1' });
  assert.equal(g.keys.length, 2);
});

test('before the page loads, and for search engines, the build day shows', () => {
  assert.deepEqual(shown('2026-12-30', null), { day: '2026-12-30', stale: false });
  assert.deepEqual(shown('2026-12-30', '2026-12-29'), { day: '2026-12-30', stale: false }, 'a wrong clock never goes back');
});

test('Dec 30 to Dec 31 with the tab open: Fan Fiesta drops and the Sun Bowl shows', () => {
  assert.deepEqual(shown('2026-12-30', '2026-12-31'), { day: '2026-12-31', stale: false });
  const dec30 = slugs(dp.todayEvents('2026-12-30').onToday);
  const dec31 = slugs(dp.todayEvents('2026-12-31').onToday);
  assert.ok(dec30.includes('sun-bowl-fan-fiesta'));
  assert.ok(!dec31.includes('sun-bowl-fan-fiesta'));
  assert.ok(dec31.includes('sun-bowl'));
});

test('Dec 31 to Jan 1: the Sun Bowl leaves Today and Sports, La Nube shows closed, UTEP Jan 2 comes up', () => {
  assert.deepEqual(shown('2026-12-31', '2027-01-01'), { day: '2027-01-01', stale: false });
  assert.ok(!slugs(dp.todayEvents('2027-01-01').onToday).includes('sun-bowl'));
  assert.ok(dp.homeDatesFor('2026-12-31').some((d) => d.team === 'sun-bowl'));
  const jan1 = dp.homeDatesFor('2027-01-01');
  assert.ok(!jan1.some((d) => d.team === 'sun-bowl'));
  assert.equal(jan1[0].date, '2027-01-02');
  const wd = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();
  assert.equal(visitOpen(VISITS['la-nube'], wd('2027-01-01'), '2027-01-01'), false);
});

test('Jan 3 to Jan 4: WinterFest ends and the weekend view moves to Jan 8-10', () => {
  assert.deepEqual(shown('2027-01-03', '2027-01-04'), { day: '2027-01-04', stale: false });
  const sun = dp.weekendFor('2027-01-03');
  assert.deepEqual([sun.fri, sun.sun], ['2027-01-01', '2027-01-03']);
  assert.ok(slugs(sun.weekend).includes('winterfest'));
  const mon = dp.weekendFor('2027-01-04');
  assert.deepEqual([mon.fri, mon.sun], ['2027-01-08', '2027-01-10']);
  assert.ok(!slugs(mon.weekend).includes('winterfest'));
  assert.ok(!slugs(dp.todayEvents('2027-01-04').onToday).includes('winterfest'));
});

test('a page older than the days it was built for shows its last day and says it may be out of date', () => {
  assert.deepEqual(shown('2026-12-30', '2027-01-01'), { day: '2027-01-01', stale: false });
  assert.deepEqual(shown('2026-12-30', '2027-01-02'), { day: '2027-01-01', stale: true });
});

test('the Sun Bowl game-day alert drops on Jan 1, also on a tab left open since Dec 31', async () => {
  const { alertOver } = await import('../app/lib/alert-day.ts');
  const { SUN_BOWL_2026_ALERT } = await import('../app/content/venues.ts');
  const until = SUN_BOWL_2026_ALERT.until;
  assert.equal(until, '2026-12-31');
  assert.equal(alertOver(until, null), false, 'before the page loads it shows as built');
  assert.equal(alertOver(until, '2026-12-30'), false);
  assert.equal(alertOver(until, '2026-12-31'), false, 'up all through game day');
  // A tab opened Dec 31 rechecks the El Paso day each minute and on return (useElPasoDay).
  assert.equal(alertOver(until, '2027-01-01'), true, 'gone at midnight Jan 1');
  // The El Paso day at 11:59 PM and 12:00 AM MST on Dec 31 / Jan 1.
  const day = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
  assert.equal(alertOver(until, day('2027-01-01T06:59:00Z')), false);
  assert.equal(alertOver(until, day('2027-01-01T07:00:00Z')), true);
});
