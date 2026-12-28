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
