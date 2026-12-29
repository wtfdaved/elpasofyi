// Sitemap dates: every page carries a real last-updated day, none in the
// future, and every date that comes from git (app/content/page-dates.ts) is a
// real day. Refresh those with `node scripts/page-dates.mjs`; npm run
// build:static does it on every deploy. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('./helpers/resolve-ts.mjs', import.meta.url);

const { default: sitemap } = await import('../app/sitemap.ts');
const { PAGE_DATES } = await import('../app/content/page-dates.ts');
const { NEIGHBORHOODS } = await import('../app/content/neighborhoods.ts');
const { GUIDES } = await import('../app/content/guides.ts');
const { GUIDES_ES } = await import('../app/content/guides-es.ts');

test('every sitemap address has a last-updated date', () => {
  const missing = sitemap().filter((u) => !u.lastModified).map((u) => u.url);
  assert.deepEqual(missing, []);
});

test('no sitemap date is in the future', () => {
  const tomorrow = Date.now() + 36 * 3600 * 1000;
  const future = sitemap().filter((u) => new Date(u.lastModified as Date).getTime() > tomorrow).map((u) => u.url);
  assert.deepEqual(future, []);
});

test('page dates from git are real YYYY-MM-DD days', () => {
  for (const [path, d] of Object.entries(PAGE_DATES)) {
    assert.match(d, /^\d{4}-\d{2}-\d{2}$/, path);
    assert.equal(new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10), d, path);
  }
});

test('every neighborhood and guide has a page date', () => {
  for (const n of NEIGHBORHOODS) assert.ok(PAGE_DATES[`/neighborhoods/${n.slug}`], n.slug);
  for (const g of GUIDES) assert.ok(g.checked || PAGE_DATES[`/guides/${g.slug}`], g.slug);
  for (const g of GUIDES_ES) assert.ok(g.checked || PAGE_DATES[`/es/guides/${g.slug}`], g.slug);
});

test('a guide edited after its check carries the later date', () => {
  const byUrl = new Map(sitemap().map((u) => [u.url, new Date(u.lastModified as Date).toISOString().slice(0, 10)]));
  const later = (a?: string, b?: string) => [a, b].filter(Boolean).sort().reverse()[0];
  for (const g of GUIDES) assert.equal(byUrl.get(`https://elpaso.fyi/guides/${g.slug}`), later(g.checked, PAGE_DATES[`/guides/${g.slug}`]), g.slug);
  for (const g of GUIDES_ES) assert.equal(byUrl.get(`https://elpaso.fyi/es/guides/${g.slug}`), later(g.checked, PAGE_DATES[`/es/guides/${g.slug}`]), g.slug);
});
