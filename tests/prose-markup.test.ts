// Post and guide bodies only use markup that app/components/Prose.tsx renders.
// Its bold matcher can't hold a link, so **[name](url)** or **[name](url):** shows
// stray asterisks on the page. Links are already bold, so write [name](url).
// Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { NEWS } = await import('../app/content/news.ts');
const { GUIDES } = await import('../app/content/guides.ts');

test('no link sits inside **bold** in a post or guide body', () => {
  const bad: string[] = [];
  const check = (where: string, lines: string[] | undefined) => {
    for (const line of lines ?? []) {
      for (const m of line.matchAll(/\*\*([^*]+)\*\*/g)) if (m[1].includes('](')) bad.push(`${where}: ${m[0].slice(0, 80)}`);
      if (/\*\*\[/.test(line)) bad.push(`${where}: ${line.slice(0, 80)}`);
    }
  };
  for (const p of NEWS) check(`news/${p.slug}`, p.body);
  for (const g of GUIDES as { slug: string; body?: string[] }[]) check(`guides/${g.slug}`, g.body);
  assert.deepEqual(bad, [], 'drop the ** around linked names');
});
