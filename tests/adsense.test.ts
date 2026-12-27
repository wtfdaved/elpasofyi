// AdSense prep: ads.txt, the tag and the no-cannabis rule. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { SITE } = await import('../app/content/site.ts');
const { NEWS } = await import('../app/content/news.ts');
const { GUIDES } = await import('../app/content/guides.ts');

const client = SITE.adsense.client as string;
const pub = client.replace(/^ca-/, '');

test('ads.txt names the same publisher as the AdSense tag', () => {
  const ads = readFileSync(new URL('../public/ads.txt', import.meta.url), 'utf8').trim();
  assert.equal(ads, `google.com, ${pub}, DIRECT, f08c47fec0942fa0`);
  assert.match(client, /^ca-pub-\d{16}$/);
});

test('ad unit IDs are empty or numeric', () => {
  for (const [place, slot] of Object.entries(SITE.adsense.slots)) assert.match(slot as string, /^(\d{10})?$/, `${place} slot`);
});

test('the AdSense tag sits in <head> after the consent defaults', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  const head = layout.slice(layout.indexOf('<head>'), layout.indexOf('</head>'));
  assert.ok(head.indexOf('CONSENT_HEAD') > -1 && head.indexOf('adsbygoogle.js') > head.indexOf('CONSENT_HEAD'));
});

// AdSense does not allow ads next to cannabis content, and every page loads the tag.
const BANNED = /\b(cannabis|marijuana|dispensar(y|ies)|thc)\b/i;

test('no guide or news story is about cannabis', () => {
  const texts = [...GUIDES, ...(NEWS as unknown as Record<string, unknown>[])].map((x) => JSON.stringify(x));
  for (const t of texts) assert.doesNotMatch(t.replace(/thc\.texas\.gov/gi, ''), BANNED);
});
