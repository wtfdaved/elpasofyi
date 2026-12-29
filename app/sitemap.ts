import type { MetadataRoute } from 'next';
import { SITE } from './content/site';
import { EAT_CHECKED, PLACES, checkedOn } from './content/places';
import { THINGS, THINGS_VERIFIED } from './content/things-to-do';
import { EVENTS_VERIFIED } from './content/events';
import { NEIGHBORHOODS } from './content/neighborhoods';
import { GUIDES } from './content/guides';
import { GUIDES_ES, esSlugFor } from './content/guides-es';
import { NEWS, NEWS_CATEGORIES } from './content/news';
import { CATEGORY_SLUGS } from './lib/newsphoto';
import { RC_LIVE } from './content/readers-choice';
import { BEST_LISTS, listSize } from './content/best-lists';
import { FAQ_CHECKED } from './content/faq';
import { VENUES, VENUES_CHECKED } from './content/venues';
import { SPORTS_CHECKED } from './content/sports';

/**
 * lastModified comes from real dates in the content: when a list was last
 * checked, when a guide was checked, when a post was published or updated.
 * Pages with no such date leave it out rather than claim the build time,
 * so search engines can trust the dates we do send.
 */
const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const newest = (dates: (string | undefined)[]) =>
  dates.filter((d): d is string => Boolean(d)).sort().reverse()[0];

// Built once per deploy (the Cloudflare build needs this said out loud).
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const newsDate = newest(NEWS.map((post) => post.updated ?? post.date));
  const guidesDate = newest(GUIDES.map((g) => g.checked));

  const withDate = (iso: string | undefined) => (iso ? { lastModified: day(iso) } : {});

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'weekly', priority: 1, ...withDate(newsDate) },
    { url: `${base}/eat`, changeFrequency: 'weekly', priority: 0.9, ...withDate(EAT_CHECKED) },
    { url: `${base}/do`, changeFrequency: 'weekly', priority: 0.9, ...withDate(THINGS_VERIFIED) },
    { url: `${base}/events`, changeFrequency: 'weekly', priority: 0.9, ...withDate(EVENTS_VERIFIED) },
    { url: `${base}/news`, changeFrequency: 'daily', priority: 0.9, ...withDate(newsDate) },
    { url: `${base}/this-weekend`, changeFrequency: 'daily', priority: 0.9, ...withDate(newsDate) },
    ...NEWS_CATEGORIES.filter((c) => NEWS.some((p) => p.category === c)).map((c) => ({
      url: `${base}/news/category/${CATEGORY_SLUGS[c]}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
      ...withDate(newest(NEWS.filter((p) => p.category === c).map((p) => p.updated ?? p.date))),
    })),
    { url: `${base}/today`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/sunset`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.7, ...withDate(FAQ_CHECKED) },
    { url: `${base}/best`, changeFrequency: 'weekly', priority: 0.8, ...withDate(EAT_CHECKED) },
    ...BEST_LISTS.filter((l) => listSize(l) >= 3).map((l) => ({
      url: `${base}/best/${l.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      ...withDate(l.group === 'do' ? THINGS_VERIFIED : EAT_CHECKED),
    })),
    { url: `${base}/guides`, changeFrequency: 'monthly', priority: 0.8, ...withDate(guidesDate) },
    { url: `${base}/neighborhoods`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/map`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/plan`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/stay`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/weather`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${base}/border-wait-times`, changeFrequency: 'hourly', priority: 0.6 },
    { url: `${base}/vote`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/vote/results`, changeFrequency: 'weekly', priority: 0.6 },
    ...RC_LIVE.map((c) => ({ url: `${base}/vote/${c.slug}`, changeFrequency: 'daily' as const, priority: 0.6 })),
    { url: `${base}/venues`, changeFrequency: 'monthly', priority: 0.7, ...withDate(VENUES_CHECKED) },
    ...VENUES.map((v) => ({ url: `${base}/venues/${v.slug}`, changeFrequency: 'monthly' as const, priority: 0.6, ...withDate(VENUES_CHECKED) })),
    { url: `${base}/sports`, changeFrequency: 'weekly', priority: 0.7, ...withDate(SPORTS_CHECKED) },
    { url: `${base}/quiz`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2026-12-28') },
    { url: `${base}/neighborhoods/match`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2026-12-28') },
    { url: `${base}/newsletter`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2026-12-28') },
    { url: `${base}/featured`, changeFrequency: 'monthly', priority: 0.4, lastModified: day('2026-12-28') },
    { url: `${base}/badge`, changeFrequency: 'monthly', priority: 0.4, lastModified: day('2026-12-26') },
    { url: `${base}/submit`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.4, lastModified: day('2026-12-27') },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const detail = (
    prefix: string,
    items: { slug: string; date?: string }[],
    priority: number,
  ): MetadataRoute.Sitemap =>
    items.map(({ slug, date }) => ({
      url: `${base}${prefix}/${slug}`,
      changeFrequency: 'monthly' as const,
      priority,
      ...withDate(date),
    }));

  return [
    ...staticRoutes,
    ...detail('/eat', PLACES.map((p) => ({ slug: p.slug, date: checkedOn(p) })), 0.7),
    ...detail('/do', THINGS.map((t) => ({ slug: t.slug, date: t.verified ?? THINGS_VERIFIED })), 0.7),
    ...detail('/neighborhoods', NEIGHBORHOODS.map((n) => ({ slug: n.slug })), 0.6),
    ...GUIDES.map((g) => {
      const es = esSlugFor(g.slug);
      return {
        url: `${base}/guides/${g.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        ...withDate(g.checked),
        ...(es ? { alternates: { languages: { en: `${base}/guides/${g.slug}`, es: `${base}/es/guides/${es}` } } } : {}),
      };
    }),
    ...GUIDES_ES.map((g) => ({
      url: `${base}/es/guides/${g.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      ...withDate(g.checked),
      alternates: { languages: { en: `${base}/guides/${g.enSlug}`, es: `${base}/es/guides/${g.slug}` } },
    })),
    ...NEWS.map((post) => ({
      url: `${base}/news/${post.slug}`,
      lastModified: day(post.updated ?? post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
