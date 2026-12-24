// Safety checks for the paid sponsor card on /eat and /do. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SPONSORS,
  elPasoToday,
  isGoodLink,
  isRealDate,
  listProblems,
  liveSponsor,
  pickSponsor,
  sponsorProblems,
  type Sponsor,
} from '../app/content/sponsors.ts';

const good: Sponsor = {
  name: 'Example Coffee Co.',
  blurb: 'Roasting in Sunset Heights since 2019.',
  href: 'https://example.com',
  page: 'eat',
  start: '2027-01-01',
  end: '2027-01-31',
};

test('the real sponsor list has no problems', () => {
  assert.deepEqual(listProblems(SPONSORS), []);
});

test('with no sponsors, both pages show the house card', () => {
  assert.equal(pickSponsor([], 'eat', '2027-01-15'), undefined);
  assert.equal(pickSponsor([], 'do', '2027-01-15'), undefined);
});

test('a good entry shows on its page, first and last day included', () => {
  for (const day of ['2027-01-01', '2027-01-15', '2027-01-31']) {
    assert.equal(pickSponsor([good], 'eat', day), good, day);
  }
  assert.equal(pickSponsor([good], 'do', '2027-01-15'), undefined);
  assert.deepEqual(sponsorProblems(good), []);
});

test('no card a day early or a day late', () => {
  assert.equal(pickSponsor([good], 'eat', '2026-12-31'), undefined);
  assert.equal(pickSponsor([good], 'eat', '2027-02-01'), undefined);
});

test('the day is El Paso time, not UTC', () => {
  // 11:30 PM Dec 31 in El Paso is already Jan 1 in UTC.
  const lateNye = new Date('2027-01-01T06:30:00Z');
  assert.equal(elPasoToday(lateNye), '2026-12-31');
  assert.equal(liveSponsor('eat', lateNye, [good]), undefined);
  // 12:30 AM Feb 1 in El Paso: the January card is over.
  assert.equal(liveSponsor('eat', new Date('2027-02-01T07:30:00Z'), [good]), undefined);
  // 11:30 PM Jan 31 in El Paso: still January.
  assert.equal(liveSponsor('eat', new Date('2027-02-01T06:30:00Z'), [good]), good);
});

test('a doubled entry shows no paid card', () => {
  assert.equal(pickSponsor([good, { ...good }], 'eat', '2027-01-15'), undefined);
  const other = { ...good, name: 'Other Cafe', start: '2027-01-01', end: '2027-03-31' };
  assert.equal(pickSponsor([good, other], 'eat', '2027-01-15'), undefined);
  // Once the overlap is over, the remaining entry shows.
  assert.equal(pickSponsor([good, other], 'eat', '2027-02-15'), other);
  // A broken duplicate still blocks the good one.
  assert.equal(pickSponsor([good, { ...good, href: 'nope' }], 'eat', '2027-01-15'), undefined);
  // Same dates on different pages is fine.
  assert.equal(pickSponsor([good, { ...good, page: 'do' }], 'eat', '2027-01-15'), good);
  assert.match(listProblems([good, { ...good }]).join('\n'), /overlap/);
  // Back-to-back months are not a double.
  const feb = { ...good, start: '2027-02-01', end: '2027-02-28' };
  assert.deepEqual(listProblems([good, feb]), []);
  assert.equal(pickSponsor([good, feb], 'eat', '2027-02-01'), feb);
});

test('a blank name or blurb shows no paid card', () => {
  for (const name of ['', '   ']) {
    assert.equal(pickSponsor([{ ...good, name }], 'eat', '2027-01-15'), undefined);
  }
  assert.equal(pickSponsor([{ ...good, blurb: '' }], 'eat', '2027-01-15'), undefined);
  assert.equal(pickSponsor([{ ...good, linkLabel: ' ' }], 'eat', '2027-01-15'), undefined);
});

test('a bad link shows no paid card', () => {
  const bad = [
    '',
    'example.com',
    'http://example.com',
    'javascript:alert(1)',
    'https://',
    'https://localhost',
    'https://example',
    'https://192.168.0.1',
    'https://user:pass@example.com',
    ' https://example.com',
    'https://exa mple.com',
  ];
  for (const href of bad) {
    assert.equal(isGoodLink(href), false, href);
    assert.equal(pickSponsor([{ ...good, href }], 'eat', '2027-01-15'), undefined, href);
  }
  for (const href of ['https://example.com', 'https://www.instagram.com/example/', 'https://example.com/menu?x=1']) {
    assert.equal(isGoodLink(href), true, href);
  }
});

test('only full calendar months show', () => {
  const part = [
    { start: '2027-01-02', end: '2027-01-31' },
    { start: '2027-01-01', end: '2027-01-30' },
    { start: '2027-01-15', end: '2027-02-14' },
    { start: '2027-02-01', end: '2027-02-27' },
  ];
  for (const r of part) {
    assert.equal(pickSponsor([{ ...good, ...r }], 'eat', '2027-01-20'), undefined, JSON.stringify(r));
    assert.equal(pickSponsor([{ ...good, ...r }], 'eat', '2027-02-10'), undefined, JSON.stringify(r));
  }
  // February, a leap February and a three-month run are all whole months.
  assert.equal(pickSponsor([{ ...good, start: '2027-02-01', end: '2027-02-28' }], 'eat', '2027-02-10')?.name, good.name);
  assert.equal(pickSponsor([{ ...good, start: '2028-02-01', end: '2028-02-29' }], 'eat', '2028-02-29')?.name, good.name);
  assert.equal(pickSponsor([{ ...good, start: '2027-01-01', end: '2027-03-31' }], 'eat', '2027-03-31')?.name, good.name);
});

test('dates must be real and in order', () => {
  for (const d of ['2027-02-30', '2027-13-01', '2027-1-01', '01/01/2027', '', '2027-01-01T00:00']) {
    assert.equal(isRealDate(d), false, d);
  }
  assert.equal(pickSponsor([{ ...good, end: '2027-02-30' }], 'eat', '2027-02-10'), undefined);
  assert.equal(pickSponsor([{ ...good, start: '2027-03-01', end: '2027-01-31' }], 'eat', '2027-02-10'), undefined);
  assert.match(sponsorProblems({ ...good, start: '2027-03-01', end: '2027-01-31' }).join(), /before start/);
});

test('a wrong page name shows nowhere', () => {
  const wrong = { ...good, page: 'stay' } as unknown as Sponsor;
  assert.equal(pickSponsor([wrong], 'eat', '2027-01-15'), undefined);
  assert.equal(pickSponsor([wrong], 'do', '2027-01-15'), undefined);
});
