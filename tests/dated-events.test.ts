// The dated events behind Today, This Weekend, /events, the homepage, the
// subscribed calendar and weekend posts. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { DATED_EVENTS, DATED_EVENTS_CHECKED } = await import('../app/content/dated-events.ts');
const { ANNUAL_EVENTS } = await import('../app/content/events.ts');
const { NEWS } = await import('../app/content/news.ts');
const { THINGS } = await import('../app/content/things-to-do.ts');
const { PLACES } = await import('../app/content/places.ts');
const { OCCURRENCES, asCalendarEvent, byWeek, feedEvents, oneOffs, postEvents, timeText, upcomingPicks } = await import('../app/lib/dated.ts');
const { icsFeed, icsFor } = await import('../app/lib/calendar.ts');
const { eventSchemas } = await import('../app/lib/eventschema.ts');
const { todayEvents, weekendFor } = await import('../app/lib/day-pages.ts');

const days = (e: { on: string | string[] }) => [e.on].flat();
const ids = (list: { event: { id: string } }[]) => list.map((o) => o.event.id);
const uids = (ics: string) => [...ics.matchAll(/^UID:(.+)@elpaso\.fyi/gm)].map((m) => m[1]);

test('every entry is well formed', () => {
  assert.match(DATED_EVENTS_CHECKED, /^\d{4}-\d{2}-\d{2}$/);
  for (const e of DATED_EVENTS) {
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, e.id);
    assert.ok(days(e).length > 0, e.id);
    assert.equal(new Set(days(e)).size, days(e).length, `${e.id} lists a day twice`);
    for (const d of days(e)) assert.equal(new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10), d, `${e.id}: ${d}`);
    for (const t of [e.start, e.end]) if (t) assert.match(t, /^([01]\d|2[0-3]):[0-5]\d$/, `${e.id}: ${t}`);
    if (e.end) assert.ok(e.start, `${e.id} has an end and no start`);
    assert.ok(e.link?.url.startsWith('https://'), `${e.id} needs a link to its listing`);
  }
});

test('IDs are unique, and never match a yearly event', () => {
  const all = OCCURRENCES.map((o) => o.uid);
  assert.equal(new Set(DATED_EVENTS.map((e) => e.id)).size, DATED_EVENTS.length);
  assert.equal(new Set(all).size, all.length);
  const yearly = new Set(ANNUAL_EVENTS.flatMap((e) => [e.slug, ...(e.next ? [`${e.slug}-${e.next.start.slice(0, 4)}`] : [])]));
  for (const u of all) assert.ok(!yearly.has(u), u);
});

test('place links go to pages that exist', () => {
  const pages = new Set([...THINGS.map((t) => `/do/${t.slug}`), ...PLACES.map((p) => `/eat/${p.slug}`), '/sports']);
  for (const e of DATED_EVENTS) if (e.placeHref) assert.ok(pages.has(e.placeHref.split('#')[0]), `${e.id}: ${e.placeHref}`);
});

test('times read the way we write them', () => {
  const t = (start?: string, end?: string) => timeText({ start, end });
  assert.equal(t('18:00', '22:00'), '6 to 10 p.m.');
  assert.equal(t('12:00', '14:00'), 'Noon to 2 p.m.');
  assert.equal(t('20:30', '00:00'), '8:30 p.m. to midnight');
  assert.equal(t('10:30', '13:00'), '10:30 a.m. to 1 p.m.');
  assert.equal(t('12:00'), 'Noon');
  assert.equal(t(), undefined);
});

test('Today and This Weekend list the day’s events, in time order, and move on', () => {
  const jan2 = todayEvents('2027-01-02');
  assert.ok(ids(jan2.datedToday).includes('valerie-ponzio-zin-valle'));
  assert.ok(ids(jan2.datedToday).includes('aqua-strength-marty-robbins'), 'weekly classes show on their day');
  const starts = jan2.datedToday.map((o) => o.event.start ?? '');
  assert.deepEqual(starts, [...starts].sort());
  assert.ok(!jan2.datedSoon.some((o) => o.event.weekly || o.day === '2027-01-02' || o.day > '2027-01-09'));

  const sat = weekendFor('2027-01-02');
  assert.deepEqual([...new Set(sat.dated.map((o) => o.day))], ['2027-01-02', '2027-01-03']);
  assert.deepEqual([...new Set(weekendFor('2027-01-03').dated.map((o) => o.day))], ['2027-01-03'], 'Saturday is gone on Sunday');
  const mon = weekendFor('2027-01-04');
  assert.deepEqual([...new Set(mon.dated.map((o) => o.day))], ['2027-01-08', '2027-01-09', '2027-01-10']);
});

test('/events groups by week, Monday to Sunday', () => {
  const weeks = byWeek(oneOffs(OCCURRENCES.filter((o) => o.day >= '2027-01-02')));
  assert.equal(weeks[0].to, '2027-01-03');
  assert.deepEqual([weeks[1].from, weeks[1].to], ['2027-01-04', '2027-01-10']);
  assert.ok(weeks.every((w) => w.items.every((o) => o.day <= w.to && !o.event.weekly)));
});

test('the subscribed calendar adds dated events and keeps every yearly ID', () => {
  const now = new Date('2027-01-02T19:00:00Z');
  const before = uids(icsFeed(ANNUAL_EVENTS, now));
  const after = uids(icsFeed([...ANNUAL_EVENTS, ...feedEvents('2027-01-02')], now));
  assert.equal(new Set(after).size, after.length, 'no ID twice');
  for (const u of before) assert.ok(after.includes(u), `${u} must keep its ID`);
  assert.ok(after.includes('blue-october-2027-01-30'));
  assert.ok(after.includes('gabriel-iglesias-2027-01-07') && after.includes('gabriel-iglesias-2027-01-08'), 'one ID per night');
  assert.ok(!after.some((u) => u.startsWith('aqua-strength')), 'weekly classes stay out');
  const later = uids(icsFeed([...ANNUAL_EVENTS, ...feedEvents('2027-01-04')], new Date('2027-01-04T19:00:00Z')));
  assert.ok(!later.some((u) => u.endsWith('2027-01-02') || u.endsWith('2027-01-03')), 'past dates drop off');
});

test('calendar files carry El Paso times, midnight ends, and all-day entries with no posted time', () => {
  const ics = (uid: string) => icsFor(asCalendarEvent(OCCURRENCES.find((o) => o.uid === uid)!))!;
  assert.match(ics('valerie-ponzio-zin-valle-2027-01-02'), /DTSTART:20270102T200000Z\r\nDTEND:20270102T230000Z/);
  const lounge = ics('la-sonora-cache-franklins-lounge-2027-01-02');
  assert.match(lounge, /DTSTART:20270103T033000Z\r\nDTEND:20270103T070000Z/);
  assert.match(lounge, /Sunland Park\\, NM/);
  assert.match(ics('sensory-sunday-zoo-2027-01-03'), /DTSTART;VALUE=DATE:20270103/);
  for (const o of OCCURRENCES) for (const line of icsFor(asCalendarEvent(o))!.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, o.uid);
});

test('event data does not call a listing site the organizer', () => {
  const o = OCCURRENCES.find((x) => x.uid === 'country-2-step-class-2027-01-03')!;
  const event = asCalendarEvent(o);
  const [s] = eventSchemas([{ event, date: event.next!, daysAway: 0, happeningNow: true }]);
  assert.equal(s.startDate, '2027-01-03T16:00:00-07:00');
  assert.ok(!('organizer' in s));
});

test('the homepage gets each bigger event once, at its next date', () => {
  const picks = upcomingPicks('2027-01-08');
  assert.equal(picks.filter((p) => p.event.slug.startsWith('gabriel-iglesias')).length, 1);
  assert.equal(picks[0].event.slug, 'gabriel-iglesias-2027-01-08');
});

test('the weekend post shows the same events as the calendar', () => {
  const post = NEWS.find((p) => p.slug === 'el-paso-events-dec-26-jan-3-2026')!;
  const cards = post.events!.filter((e) => e.day >= '2027-01-02' && !e.until);
  assert.deepEqual(cards, postEvents('2027-01-02', '2027-01-03'));
  assert.equal(cards.length, OCCURRENCES.filter((o) => o.day === '2027-01-02' || o.day === '2027-01-03').length);
});
