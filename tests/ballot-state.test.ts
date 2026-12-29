// Readers' Choice ballot: what a page left open does when a new month starts. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { isNewestLoad, roundAfterLoad, placesOnBallot } = await import('../app/lib/ballot-state.ts');

const JAN = { round: '2027-01', roundLabel: 'January edition' };
const FEB = { round: '2027-02', roundLabel: 'February edition' };

test('the first load sets the month and changes nothing else', () => {
  const r = roundAfterLoad({ id: '', label: '' }, JAN);
  assert.deepEqual(r.round, { id: '2027-01', label: 'January edition' });
  assert.equal(r.changed, false);
  assert.equal(r.notice, '');
});

test('a reload in the same month keeps the reader\u2019s pick', () => {
  const r = roundAfterLoad({ id: '2027-01', label: 'January edition' }, JAN);
  assert.equal(r.changed, false);
  assert.equal(r.notice, '');
});

test('a reload into a new month clears the pick and names both months', () => {
  const r = roundAfterLoad({ id: '2027-01', label: 'January edition' }, FEB);
  assert.equal(r.changed, true);
  assert.deepEqual(r.round, { id: '2027-02', label: 'February edition' });
  assert.match(r.notice, /January edition has closed\. This is now the February edition ballot/);
  assert.match(r.notice, /pick again/);
  // A load that answers without a month also counts as a change, so an old pick never stays armed.
  assert.equal(roundAfterLoad({ id: '2027-01', label: 'January edition' }, {}).changed, true);
});

test('a slower load that started before midnight never overwrites the newer February one', () => {
  // The page plays the loads out in the order they answer.
  let started = 0;
  let shown = { id: '2027-01', label: 'January edition' };
  let pick = 'some-place';
  const answer = (n: number, data: { round?: unknown; roundLabel?: unknown }) => {
    if (!isNewestLoad(n, started)) return false;
    const r = roundAfterLoad(shown, data);
    shown = r.round;
    if (r.changed) pick = '';
    return true;
  };
  const a = ++started; // started 11:59 PM, still January
  const b = ++started; // started 12:00 AM, February
  assert.equal(answer(b, FEB), true);
  assert.equal(pick, '', 'the January pick is cleared');
  pick = 'february-pick';
  assert.equal(answer(a, JAN), false, 'the late January answer is ignored');
  assert.deepEqual(shown, { id: '2027-02', label: 'February edition' });
  assert.equal(pick, 'february-pick');
});

test('the ballot shows the places the vote service lists for this month', () => {
  const places = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }];
  assert.deepEqual(placesOnBallot(places, ['c', 'a']).map((p) => p.slug), ['a', 'c'], 'page order kept');
  assert.deepEqual(placesOnBallot(places, undefined), places, 'no list: show every place');
  assert.deepEqual(placesOnBallot(places, ['a', 7, null]).map((p) => p.slug), ['a']);
});

test('a ballot sent with details shows every saved nominee, even one the page was built without', () => {
  const places = [
    { slug: 'a', name: 'A', kind: 'Tacos', area: 'Central' },
    { slug: 'b', name: 'B', kind: 'Tacos', area: 'East' },
  ];
  const sent = [
    { slug: 'a', name: 'A', kind: 'Tacos', area: 'Central' },
    { slug: 'z', name: 'Z New', kind: 'Tacos', area: 'West' },
  ];
  const shown = placesOnBallot(places, sent);
  assert.deepEqual(shown.map((p) => p.slug), ['a', 'z'], 'B left this month\'s ballot; Z joined after the page was built');
  assert.equal(shown[1].name, 'Z New');
  assert.deepEqual(placesOnBallot(places, [{ slug: 3 }, null, { name: 'no slug' }]), []);
});

test("the saved list's name and details win over the ones the page was built with", () => {
  const places = [{ slug: 'a', name: 'Old Name', kind: 'Tacos', area: 'Central', extra: 1 }];
  const shown = placesOnBallot(places, [{ slug: 'a', name: 'Saved Name', kind: 'Taqueria', area: 'Northeast' }]);
  assert.deepEqual(shown, [{ slug: 'a', name: 'Saved Name', kind: 'Taqueria', area: 'Northeast', extra: 1 }]);
  assert.deepEqual(placesOnBallot(places, []), [], 'a category off the ballot shows no places');
});
