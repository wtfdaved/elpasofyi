// The site menu. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { NAV } = await import('../app/content/site.ts');

test('every menu entry has its own icon in the header (a missing one crashed the menu on Dec 28, 2026)', async () => {
  const header = await readFile(new URL('../app/components/SiteHeader.tsx', import.meta.url), 'utf8');
  const block = header.slice(header.indexOf('export const ICONS'), header.indexOf('};', header.indexOf('export const ICONS')));
  for (const item of NAV) assert.ok(block.includes(`'${item.href}':`), `add an icon for ${item.href} in SiteHeader ICONS`);
});

test('the footer stays short, and every link in it goes to a real page', async () => {
  const { FOOTER_NAV, FOOTER_LEGAL } = await import('../app/content/site.ts');
  const links = [...FOOTER_NAV.flatMap((g: { links: { href: string }[] }) => g.links), ...FOOTER_LEGAL].map((l: { href: string }) => l.href);
  for (const g of FOOTER_NAV) assert.ok(g.links.length <= 5, `${g.title} has more than five links`);
  assert.equal(new Set(links).size, links.length, 'a footer link is listed twice');
  for (const href of links) await readFile(new URL(`../app${href}/page.tsx`, import.meta.url), 'utf8');
  for (const must of ['/contact', '/privacy', '/terms']) assert.ok(links.includes(must), `${must} must stay in the footer`);
});

test('menu links are in the page even while the menu is closed, so search engines can follow them', async () => {
  const header = await readFile(new URL('../app/components/SiteHeader.tsx', import.meta.url), 'utf8');
  assert.ok(header.includes('<div hidden={!open}>'));
});
