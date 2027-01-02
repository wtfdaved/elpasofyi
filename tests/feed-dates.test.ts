// RSS feed dates: El Paso's real offset for the season, no future times, and a
// last-updated time that covers every story. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { denverOffsetMinutes, elPasoNoon, feedLastUpdated, postPublished } = await import('../app/lib/feed-dates.ts');
const { NEWS_PUBLISHED_AT } = await import('../app/content/news-times.ts');
const { NEWS } = await import('../app/content/news.ts');

test('noon uses MST in winter and MDT in summer', () => {
  assert.equal(elPasoNoon('2026-12-27').toISOString(), '2026-12-27T19:00:00.000Z');
  assert.equal(elPasoNoon('2026-07-04').toISOString(), '2026-07-04T18:00:00.000Z');
  // The days of the 2027 clock changes (Mar 14 and Nov 7).
  assert.equal(elPasoNoon('2027-03-14').toISOString(), '2027-03-14T18:00:00.000Z');
  assert.equal(elPasoNoon('2027-11-07').toISOString(), '2027-11-07T19:00:00.000Z');
  assert.equal(denverOffsetMinutes(new Date('2026-12-27T19:00:00Z')), -420);
  assert.equal(denverOffsetMinutes(new Date('2026-07-04T18:00:00Z')), -360);
});

test('a post with no known time is never dated after the build', () => {
  const morning = new Date('2026-12-27T16:30:00Z'); // 9:30 AM in El Paso
  assert.equal(postPublished({ slug: 'x', date: '2026-12-27' }, {}, morning).toISOString(), morning.toISOString());
  const evening = new Date('2026-12-28T01:00:00Z'); // 6 PM in El Paso
  assert.equal(postPublished({ slug: 'x', date: '2026-12-27' }, {}, evening).toISOString(), '2026-12-27T19:00:00.000Z');
});

test('a known time wins over noon', () => {
  const now = new Date('2026-12-28T01:00:00Z');
  const t = postPublished({ slug: 'a', date: '2026-12-26' }, { a: '2026-12-26T14:01:26-07:00' }, now);
  assert.equal(t.toISOString(), '2026-12-26T21:01:26.000Z');
});

test('last updated is the latest change across all stories, not just the newest one', () => {
  const now = new Date('2026-12-28T01:00:00Z');
  const posts = [
    { slug: 'newest', date: '2026-12-26' },
    { slug: 'older', date: '2026-12-18', updated: '2026-12-27' },
  ];
  assert.equal(feedLastUpdated(posts, {}, now).toISOString(), '2026-12-27T19:00:00.000Z');
  // Built that morning, the update can't be dated after the build.
  const morning = new Date('2026-12-27T16:30:00Z');
  assert.equal(feedLastUpdated(posts, {}, morning).toISOString(), morning.toISOString());
});

test('every known publish time is a real post, on its own date in El Paso', () => {
  const bySlug = new Map(NEWS.map((p) => [p.slug, p]));
  for (const [slug, iso] of Object.entries(NEWS_PUBLISHED_AT)) {
    const post = bySlug.get(slug);
    assert.ok(post, `${slug} is not a news post`);
    assert.match(iso, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/, `${slug} needs a full time with offset`);
    const t = new Date(iso);
    const local = new Date(t.getTime() + denverOffsetMinutes(t) * 60_000).toISOString().slice(0, 10);
    assert.equal(local, post!.date, `${slug} time falls on ${local}, post date is ${post!.date}`);
    assert.equal(Number(iso.slice(-6, -3)) * 60, denverOffsetMinutes(t), `${slug} offset is not El Paso's for that date`);
  }
});
