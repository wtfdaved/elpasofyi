import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { ANNUAL_EVENTS } = await import('../app/content/events.ts');
const { PINS } = await import('../app/content/pins.ts');
const { partnerStay } = await import('../app/content/partner-stays.ts');
const { EVENT_POST_STAY_BOX, EVENT_STAY_NEAR, hotelsNearEvent, hotelsNearPlace } = await import('../app/lib/event-stays.ts');

test('every hotel link points at a real annual event and a real map pin', () => {
  const slugs = new Set(ANNUAL_EVENTS.map((e) => e.slug));
  for (const [slug, near] of Object.entries(EVENT_STAY_NEAR)) {
    assert.ok(slugs.has(slug), `${slug} is not an annual event`);
    assert.ok(near.pin || near.address, `${slug} has no place`);
    if (near.pin) assert.ok(PINS[near.pin], `${slug}: pin ${near.pin} is missing`);
  }
});

test('hotel links use our Stay22 ID and a per-event campaign', () => {
  const stay = hotelsNearEvent('sun-bowl');
  assert.ok(stay);
  const url = new URL(stay.href);
  assert.equal(url.hostname, 'www.stay22.com');
  assert.equal(url.searchParams.get('aid'), 'elpasofyi');
  assert.equal(url.searchParams.get('campaign'), 'event_sun_bowl');
  const rodeo = new URL(hotelsNearEvent('southwestern-rodeo')!.href);
  assert.ok(rodeo.searchParams.get('address')?.includes('Paisano'));
  assert.equal(hotelsNearEvent('amigo-airsho'), undefined);
});

test('event cards in posts link hotels only when the place has a pin', () => {
  assert.ok(hotelsNearPlace('/do/el-paso-zoo', 'x'));
  assert.equal(hotelsNearPlace('/do/not-a-place', 'x'), undefined);
  assert.equal(hotelsNearPlace(undefined, 'x'), undefined);
  assert.equal(hotelsNearPlace('https://example.com', 'x'), undefined);
});

test('the default Events hotel box uses real partner stays', () => {
  for (const id of EVENT_POST_STAY_BOX.picks) assert.ok(partnerStay(id), id);
  const page = readFileSync('app/news/[slug]/page.tsx', 'utf8');
  assert.match(page, /post\.category === 'Events' \? EVENT_POST_STAY_BOX/);
});

test('hotel links carry the sponsored rel and a commission note', () => {
  const link = readFileSync('app/components/StayNearLink.tsx', 'utf8');
  assert.match(link, /rel="sponsored noopener noreferrer"/);
  for (const f of ['app/components/HappeningNext.tsx', 'app/events/page.tsx']) {
    assert.match(readFileSync(f, 'utf8'), /HOTEL_LINK_NOTE/, f);
  }
});
