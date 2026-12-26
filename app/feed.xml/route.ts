import { NEWS } from '../content/news';
import { SITE } from '../content/site';

/** RSS 2.0 for The Dispatch, newest 30 posts, so readers and apps can follow along. */
export const revalidate = 3600;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const rfc822 = (iso: string) => new Date(`${iso}T12:00:00-07:00`).toUTCString();

export function GET() {
  const items = NEWS.slice(0, 30)
    .map((p) => {
      const url = `${SITE.url}/news/${p.slug}`;
      return [
        '    <item>',
        `      <title>${esc(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(p.date)}</pubDate>`,
        `      <category>${esc(p.category)}</category>`,
        `      <description>${esc(p.dek)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`The Dispatch — ${SITE.name}`)}</title>
    <link>${SITE.url}/news</link>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc('What is going on in El Paso, Texas: weekly event picks, food news and explainers.')}</description>
    <language>en-us</language>
    <lastBuildDate>${rfc822(NEWS[0].updated ?? NEWS[0].date)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
}
