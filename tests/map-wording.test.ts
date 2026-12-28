// Map wording: the tile, menu and map page talk about mapped places and directions,
// and the caption counts come from the pins, not fixed numbers. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { allMapPins, mapCounts } = await import('../app/lib/mappins.ts');
const { PLACES } = await import('../app/content/places.ts');
const { THINGS } = await import('../app/content/things-to-do.ts');

test('map counts come from the listings and their pins', () => {
  const pins = allMapPins();
  const c = mapCounts(pins);
  assert.equal(c.listings, PLACES.length + THINGS.length);
  assert.equal(c.mapped, pins.length);
  assert.ok(c.mapped < c.listings, 'some listings have no pin');
  assert.ok(c.spots <= c.mapped && c.spots > 0);
});

test('two pins at one address count as one spot', () => {
  const c = mapCounts([
    { lat: 31.7697661, lng: -106.3726102 },
    { lat: 31.7697660, lng: -106.3726101 },
    { lat: 31.8, lng: -106.4 },
  ]);
  assert.equal(c.mapped, 3);
  assert.equal(c.spots, 2);
});

test('no page claims every listing is pinned or dates every pin', () => {
  for (const file of ['app/page.tsx', 'app/content/site.ts', 'app/map/page.tsx']) {
    const src = readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /Every listing, pinned|Every listing with an address, pinned|Every El Paso restaurant/);
    assert.doesNotMatch(src, /PINS_CHECKED/);
  }
});
