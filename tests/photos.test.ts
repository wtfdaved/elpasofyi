// Every post and guide has its own credited, free-license lead photo. Run with `npm test`.
// A new post or guide fails here until it gets an entry in app/content/photos-posts.ts
// (or photos.ts), so nothing goes live without a picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { PHOTOS, getPhoto, photoAt, shareImage } = await import('../app/content/photos.ts');
const { POST_PHOTOS } = await import('../app/content/photos-posts.ts');
const { NEWS } = await import('../app/content/news.ts');
const { GUIDES } = await import('../app/content/guides.ts');
const { postPhotoKey } = await import('../app/lib/newsphoto.ts');

test('every Dispatch post has its own photo', () => {
  const missing = NEWS.filter((p) => !getPhoto(`news/${p.slug}`)).map((p) => p.slug);
  assert.deepEqual(missing, [], `add a news/<slug> photo to photos-posts.ts for: ${missing.join(', ')}`);
  for (const p of NEWS) assert.equal(postPhotoKey(p), `news/${p.slug}`);
});

test('every guide has its own photo (Spanish guides use the English one)', () => {
  const missing = GUIDES.filter((g) => !getPhoto(`guides/${g.slug}`)).map((g) => g.slug);
  assert.deepEqual(missing, [], `add a guides/<slug> photo for: ${missing.join(', ')}`);
});

test('no two posts or guides share a lead photo', () => {
  const keys = [...NEWS.map((p) => `news/${p.slug}`), ...GUIDES.map((g) => `guides/${g.slug}`)];
  const seen = new Map<string, string>();
  for (const k of keys) {
    const src = getPhoto(k)!.src.split('?')[0];
    assert.ok(!seen.has(src), `${k} uses the same picture as ${seen.get(src)}`);
    seen.set(src, k);
  }
});

test('post photos do not replace an older photo by accident', () => {
  for (const k of Object.keys(POST_PHOTOS)) {
    assert.match(k, /^(news|guides)\//, `${k} belongs in photos.ts`);
  }
  const fileKeys = Object.keys(PHOTOS).filter((k) => !(k in POST_PHOTOS));
  assert.ok(fileKeys.length > 30, 'photos.ts entries went missing');
});

test('every photo is credited, licensed and described', () => {
  for (const [k, p] of Object.entries(PHOTOS)) {
    assert.ok(p.alt.length > 10, `${k}: alt text`);
    assert.ok(p.author, `${k}: author`);
    assert.ok(p.license, `${k}: license`);
    assert.match(p.sourceUrl, /^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|unsplash\.com\/photos\/)/, `${k}: source page`);
    assert.ok(p.width >= 900 && p.height >= 300, `${k}: too small for a lead photo`);
    if (p.sourceUrl.startsWith('https://unsplash.com/')) {
      assert.equal(p.license, 'Unsplash License', k);
      assert.match(p.src, /^https:\/\/images\.unsplash\.com\/photo-[\w-]+\?/, `${k}: Unsplash image address`);
      const u = new URL(p.src);
      assert.equal(u.searchParams.get('w'), String(p.width), `${k}: width`);
      assert.equal(u.searchParams.get('auto'), 'format', `${k}: serve WebP/AVIF`);
    } else {
      assert.ok(p.src.startsWith('/photos/') || p.src.startsWith('https://upload.wikimedia.org/'), `${k}: image address`);
      if (/^CC BY/.test(p.license)) assert.ok(p.licenseUrl, `${k}: CC licenses need their link`);
    }
  }
});

test('cards ask for a smaller copy', () => {
  const u = getPhoto('news/where-to-buy-tamales-el-paso-holidays')!;
  const small = new URL(photoAt(u, 640));
  assert.equal(small.searchParams.get('w'), '640');
  assert.equal(small.searchParams.get('h'), '360');
  const c = getPhoto('news/sun-bowl-2026-game-day-guide')!;
  assert.match(photoAt(c, 640), /\/960px-El_Paso_Sun_Bowl_Stadium\.jpg$/);
  assert.match(photoAt(c, 300), /\/330px-/);
  const tif = getPhoto('guides/day-trips-from-el-paso')!;
  assert.match(photoAt(tif, 500), /\/lossy-page1-500px-/);
  const own = getPhoto('do/hueco-tanks')!;
  assert.equal(photoAt(own, 640), own.src);
});

test('shared links show the page photo', () => {
  const p = getPhoto('do/hueco-tanks')!;
  assert.equal(shareImage(p, 'https://elpaso.fyi').url, `https://elpaso.fyi${p.src}`);
  assert.equal(shareImage(undefined, 'https://elpaso.fyi').url, '/og-image.svg');
});
