// The Best of El Paso lists, the events calendar feed and the FAQ. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { BEST_LISTS, getList, listSize, placesFor, thingsFor, listsForPlace } = await import('../app/content/best-lists.ts');
const { PLACES } = await import('../app/content/places.ts');
const { THINGS } = await import('../app/content/things-to-do.ts');
const { ANNUAL_EVENTS } = await import('../app/content/events.ts');
const { icsFeed } = await import('../app/lib/calendar.ts');
const { FAQ } = await import('../app/content/faq.ts');
const { GUIDES } = await import('../app/content/guides.ts');

test('every list has a unique slug and a search title that fits', () => {
  const slugs = BEST_LISTS.map((l) => l.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const l of BEST_LISTS) assert.ok(`${l.seoTitle} | elpaso.fyi`.length <= 65, `${l.slug} title is too long`);
});

test('lists only name places and things that are on the site, and never a closed one', () => {
  const places = new Set(PLACES.map((p) => p.slug));
  const things = new Set(THINGS.map((t) => t.slug));
  for (const l of BEST_LISTS) {
    if (l.group === 'do') {
      for (const t of thingsFor(l)) {
        assert.ok(things.has(t.slug));
        assert.notEqual(t.cost, 'Closed', `${t.slug} is closed but on ${l.slug}`);
      }
    } else for (const p of placesFor(l)) assert.ok(places.has(p.slug));
  }
});

test('every published list has at least three picks and its related lists exist', () => {
  const published = BEST_LISTS.filter((l) => listSize(l) >= 3);
  assert.ok(published.length >= 25, `only ${published.length} lists`);
  for (const l of published) for (const r of l.related) assert.ok(getList(r), `${l.slug} points to missing list ${r}`);
});

test('a bar with no kitchen is never on a date-night or cheap-eats list', () => {
  for (const slug of ['date-night', 'cheap-eats']) {
    const l = getList(slug);
    assert.ok(l && l.group !== 'do');
    for (const p of placesFor(l as never)) assert.ok(!p.drinksOnly, `${p.slug} on ${slug}`);
  }
});

test('every place shows up on at least one list', () => {
  for (const p of PLACES) assert.ok(listsForPlace(p).length > 0, `${p.slug} is on no list`);
});

test('the calendar feed is valid and leaves out events that are over', () => {
  const now = new Date('2026-12-27T19:00:00Z');
  const ics = icsFeed(ANNUAL_EVENTS, now);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, (ics.match(/END:VEVENT/g) ?? []).length);
  for (const line of ics.split('\r\n')) assert.ok(line.length <= 75, `line too long: ${line}`);
  const over = ANNUAL_EVENTS.filter((e) => e.next && (e.next.end ?? e.next.start) < '2026-12-27');
  for (const e of over) assert.ok(!ics.includes(`UID:${e.slug}-${e.next!.start.slice(0, 4)}@`), `${e.slug} is over but in the feed`);
  const ahead = ANNUAL_EVENTS.filter((e) => e.next && (e.next.end ?? e.next.start) >= '2026-12-27');
  for (const e of ahead) assert.ok(ics.includes(`UID:${e.slug}-${e.next!.start.slice(0, 4)}@`), `${e.slug} is missing`);
});

test('FAQ answers link only to pages that exist', () => {
  const guides = new Set(GUIDES.map((g) => g.slug));
  const lists = new Set(BEST_LISTS.map((l) => l.slug));
  const pages = new Set(['/', '/eat', '/do', '/stay', '/weather', '/events', '/today', '/this-weekend', '/border-wait-times', '/neighborhoods', '/best']);
  for (const item of FAQ.flatMap((g) => g.items)) {
    for (const [, href] of item.a.matchAll(/\]\((\/[^)]*)\)/g)) {
      const path = href.split('#')[0] || '/';
      const [, top, slug] = path.split('/');
      if (top === 'guides') assert.ok(guides.has(slug), `missing guide ${slug}`);
      else if (top === 'best' && slug) assert.ok(lists.has(slug), `missing list ${slug}`);
      else assert.ok(pages.has(path), `unknown page ${path}`);
    }
    if (item.source) assert.ok(item.source.url.startsWith('https://'));
  }
});

test('every part of town on /eat has its own list', async () => {
  const { AREA_LISTS } = await import('../app/content/best-lists.ts');
  assert.equal(AREA_LISTS.length, 6);
});
