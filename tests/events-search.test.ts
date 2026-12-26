// This Weekend picks, Add to calendar times and places, and site search. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { NEWS } = await import('../app/content/news.ts');
const { ANNUAL_EVENTS, upcomingEvents } = await import('../app/content/events.ts');
const { googleCalendarUrl, icsFor } = await import('../app/lib/calendar.ts');
const { eventSchemas } = await import('../app/lib/eventschema.ts');
const { sortPicks, weekendWindow } = await import('../app/lib/weekend.ts');
const { buildSearchIndex } = await import('../app/lib/searchindex.ts');
const { queryTerms, scoreItem } = await import('../app/lib/searchtext.ts');

const event = (slug: string) => ANNUAL_EVENTS.find((e) => e.slug === slug)!;
const picksAt = (iso: string) => {
  const { fri, sun, today } = weekendWindow(new Date(iso));
  return sortPicks(NEWS, { today, from: today > fri ? today : fri, sun });
};

test('This Weekend leads with picks for that weekend, not next week', () => {
  const { weekendPicks, morePicks } = picksAt('2026-12-26T20:00:00Z'); // Saturday Dec 26, 1 PM in El Paso
  const slugs = weekendPicks.map((p) => p.slug);
  assert.equal(slugs[0], 'el-paso-events-dec-26-jan-3-2026');
  for (const s of ['where-to-watch-sun-bowl-2026-el-paso', 'sun-bowl-2026-game-day-guide', 'new-years-eve-el-paso-2026', 'things-to-do-el-paso-january-2027'])
    assert.ok(!slugs.includes(s), `${s} is not a pick for Dec 26-27`);
  const more = morePicks.map((p) => p.slug);
  assert.ok(more.indexOf('sun-bowl-2026-game-day-guide') < more.indexOf('things-to-do-el-paso-january-2027'), 'later dates before month guides');
});

test('This Weekend leaves out picks whose dates have passed', () => {
  const { weekendPicks, morePicks } = picksAt('2027-01-08T20:00:00Z');
  const all = [...weekendPicks, ...morePicks].map((p) => p.slug);
  for (const s of ['sun-bowl-2026-game-day-guide', 'new-years-eve-el-paso-2026', 'el-paso-events-dec-26-jan-3-2026']) assert.ok(!all.includes(s), s);
  assert.ok(all.includes('things-to-do-el-paso-january-2027'));
});

test('Add to calendar saves the Sun Bowl at noon and Fan Fiesta 4 to 10 p.m., El Paso time', () => {
  const bowl = new URL(googleCalendarUrl(event('sun-bowl'))!);
  assert.equal(bowl.searchParams.get('dates'), '20261231T190000Z/20261231T200000Z');
  assert.match(bowl.searchParams.get('details')!, /No end time is posted/);
  const fiesta = new URL(googleCalendarUrl(event('sun-bowl-fan-fiesta'))!);
  assert.equal(fiesta.searchParams.get('dates'), '20261230T230000Z/20261231T050000Z');
  const ics = icsFor(event('sun-bowl-fan-fiesta'))!;
  assert.match(ics, /DTSTART:20261230T230000Z/);
  assert.match(ics, /DTEND:20261231T050000Z/);
  // WinterFest has no posted time, so it stays an all-day entry through Jan 3.
  assert.match(icsFor(event('winterfest'))!, /DTSTART;VALUE=DATE:20261121[\s\S]*DTEND;VALUE=DATE:20270104/);
});

test("Ardovino's market is in Sunland Park, New Mexico, in calendars and event data", () => {
  const market = event('ardovinos-farmers-market');
  const url = new URL(googleCalendarUrl(market)!);
  assert.equal(url.searchParams.get('location'), "Ardovino's Desert Crossing, 1 Ardovinos Dr., Sunland Park, NM");
  assert.equal(url.searchParams.get('dates'), '20270123T160000Z/20270123T200000Z');
  assert.doesNotMatch(icsFor(market)!, /El Paso\\, TX/);
  const [schema] = eventSchemas([{ event: market, date: market.next!, daysAway: 0, happeningNow: false }]);
  assert.equal(schema.location.address.addressLocality, 'Sunland Park');
  assert.equal(schema.location.address.addressRegion, 'NM');
  assert.equal(schema.startDate, '2027-01-23T09:00:00-07:00');
  assert.equal(schema.endDate, '2027-01-23T13:00:00-07:00');
  assert.match(icsFor(event('sun-bowl'))!, /LOCATION:Sun Bowl Stadium\\, UTEP\\, El Paso\\, TX/);
});

test('An event stays upcoming through its last evening in El Paso', () => {
  // Jan 3, 2027 at 6 PM in El Paso is already Jan 4 in UTC.
  const slugs = upcomingEvents(new Date('2027-01-04T01:00:00Z')).map((u) => u.event.slug);
  assert.ok(slugs.includes('winterfest'));
  assert.ok(!upcomingEvents(new Date('2027-01-04T08:00:00Z')).map((u) => u.event.slug).includes('winterfest'));
});

const items = buildSearchIndex();
const search = (q: string) => {
  const terms = queryTerms(q);
  const phrase = terms.join(' ');
  return items
    .map((it) => ({ it, s: scoreItem(it, terms, phrase) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.it);
};

test('Search finds event names inside stories', () => {
  assert.equal(search('Elegant Alchemy')[0]?.href, '/news/new-years-eve-el-paso-2026');
  assert.equal(search('CHAN')[0]?.href, '/news/new-years-eve-el-paso-2026');
});

test('Search matches confirmed event dates', () => {
  assert.equal(search('Jan 23')[0]?.title, "Ardovino's Farmers Market");
});

test('Search treats L and J, L & J and L&J the same', () => {
  for (const q of ['L and J', 'L & J', 'L&J', 'l&j cafe']) assert.equal(search(q)[0]?.href, '/eat/l-and-j-cafe', q);
});

test("Search finds Ardovino's restaurants, stay and market, with or without the apostrophe", () => {
  for (const q of ['Ardovinos', "Ardovino's", 'Ardovino’s']) {
    const hrefs = search(q).map((h) => h.href);
    for (const h of ['/eat/ardovinos-desert-crossing', '/eat/ardovinos-pizza', '/stay#ardovinos-desert-crossing-stay', '/events']) assert.ok(hrefs.includes(h), `${q}: ${h}`);
  }
});

test('Search lists This Weekend once, first for its own name', () => {
  assert.equal(items.filter((i) => i.href === '/this-weekend').length, 1);
  assert.equal(search('this weekend')[0]?.href, '/this-weekend');
});

test('Ordinary searches still work', () => {
  assert.ok(search('Juárez').some((h) => h.href === '/guides/crossing-into-juarez'));
  assert.ok(search('juarez').some((h) => h.href === '/guides/crossing-into-juarez'));
  assert.ok(search('tacos').length > 5);
});

test('The events page lists our current event stories, soonest first, and drops ended ones', async () => {
  const { currentEventPosts } = await import('../app/lib/weekend.ts');
  const now = currentEventPosts(NEWS, '2026-12-26').map((p) => p.slug);
  assert.ok(now.includes('el-paso-events-dec-26-jan-3-2026'));
  assert.ok(now.includes('new-years-eve-el-paso-2026'));
  assert.ok(now.indexOf('new-years-eve-el-paso-2026') < now.indexOf('things-to-do-el-paso-january-2027'));
  const later = currentEventPosts(NEWS, '2027-01-05').map((p) => p.slug);
  assert.ok(!later.includes('new-years-eve-el-paso-2026'));
  assert.ok(later.includes('things-to-do-el-paso-january-2027'));
});
