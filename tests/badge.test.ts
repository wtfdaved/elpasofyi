// The free "Featured on elpaso.fyi" badge. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { BADGE_TARGETS, badgeHref, captionFor, embedCode, getBadgeTarget, webBadgeSvg } = await import('../app/lib/badge.ts');
const { PLACES } = await import('../app/content/places.ts');
const { THINGS } = await import('../app/content/things-to-do.ts');

test('every listing has exactly one badge page, and nothing else does', () => {
  assert.equal(BADGE_TARGETS.length, PLACES.length + THINGS.length);
  const kits = new Set(BADGE_TARGETS.map((t) => t.kit));
  assert.equal(kits.size, BADGE_TARGETS.length, 'two listings share a badge page');
  for (const p of PLACES) assert.ok(getBadgeTarget('eat', p.slug), `no badge for eat/${p.slug}`);
  for (const t of THINGS) assert.ok(getBadgeTarget('do', t.slug), `no badge for do/${t.slug}`);
});

test('a badge links to the place on elpaso.fyi, tagged for analytics', () => {
  const t = BADGE_TARGETS[0];
  const url = new URL(badgeHref(t));
  assert.equal(url.origin, 'https://elpaso.fyi');
  assert.equal(url.pathname, t.listing);
  assert.equal(url.searchParams.get('utm_source'), 'featured_badge');
  assert.equal(url.searchParams.get('utm_content'), `${t.group}-${t.slug}`);
  assert.equal(new URL(badgeHref(t, 'social')).searchParams.get('utm_medium'), 'social');
});

test('embed code is safe with names that have quotes or ampersands', () => {
  const t = { ...BADGE_TARGETS[0], name: `Joe's "Best" Tacos & <Bar>` };
  const code = embedCode(t, 'light');
  assert.ok(code.includes('Joe\'s &quot;Best&quot; Tacos &amp; &lt;Bar&gt;'));
  assert.ok(code.includes('src="https://elpaso.fyi/badge/light.svg"'));
  assert.ok(!code.includes('<script'));
});

test('the web badge SVG says what it is', () => {
  for (const theme of ['light', 'dark'] as const) {
    const svg = webBadgeSvg(theme);
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.includes('FEATURED ON'));
    assert.ok(svg.includes('elpaso.fyi'));
  }
});

test('the caption names the place and its page', () => {
  const t = BADGE_TARGETS[0];
  const c = captionFor(t);
  assert.ok(c.includes(t.name));
  assert.ok(c.includes(`elpaso.fyi${t.listing}`));
});
