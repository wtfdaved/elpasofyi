import type { MetadataRoute } from 'next';
import { SITE } from './content/site';
import { EAT_CHECKED, PLACES, checkedOn } from './content/places';
import { THINGS, THINGS_VERIFIED } from './content/things-to-do';
import { EVENTS_VERIFIED } from './content/events';
import { DATED_EVENTS_CHECKED } from './content/dated-events';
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
import { PAGE_DATES } from './content/page-dates';

/**
 * lastModified comes from real dates in the content: when a list was last
 * checked, when a guide was checked, when a post was published or updated.
 * Pages with no such date use PAGE_DATES: the day the page itself last
 * changed in git (scripts/page-dates.mjs). Nothing claims the build time, so
 * search engines can trust every date we send. Live pages (Today, Weather,
 * Border wait times, Sunset, the ballots) are dated by their last code change,
 * not by the data, which changes all day.
 */
const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const newest = (dates: (string | undefined)[]) =>
  dates.filter((d): d is string => Boolean(d)).sort().reverse()[0];

// Built once per deploy (the Cloudflare build needs this said out loud).
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const newsDate = newest(NEWS.map((post) => post.updated ?? post.date));
  // A guide is as new as the later of its checked date and its last text
  // change: an edit after the check (a new tip, a fixed hour) still counts.
  const guideDate = (g: { slug: string; checked?: string }) => newest([g.checked, PAGE_DATES[`/guides/${g.slug}`]]);
  const guideEsDate = (g: { slug: string; checked?: string }) => newest([g.checked, PAGE_DATES[`/es/guides/${g.slug}`]]);
  const guidesDate = newest(GUIDES.map(guideDate));

  const withDate = (iso: string | undefined) => (iso ? { lastModified: day(iso) } : {});
  const pageDate = (path: string) => withDate(PAGE_DATES[path]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'weekly', priority: 1, ...withDate(newsDate) },
    { url: `${base}/eat`, changeFrequency: 'weekly', priority: 0.9, ...withDate(EAT_CHECKED) },
    { url: `${base}/do`, changeFrequency: 'weekly', priority: 0.9, ...withDate(THINGS_VERIFIED) },
    { url: `${base}/events`, changeFrequency: 'weekly', priority: 0.9, ...withDate(DATED_EVENTS_CHECKED > EVENTS_VERIFIED ? DATED_EVENTS_CHECKED : EVENTS_VERIFIED) },
    { url: `${base}/news`, changeFrequency: 'daily', priority: 0.9, ...withDate(newsDate) },
    { url: `${base}/this-weekend`, changeFrequency: 'daily', priority: 0.9, ...withDate(newsDate) },
    ...NEWS_CATEGORIES.filter((c) => NEWS.some((p) => p.category === c)).map((c) => ({
      url: `${base}/news/category/${CATEGORY_SLUGS[c]}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
      ...withDate(newest(NEWS.filter((p) => p.category === c).map((p) => p.updated ?? p.date))),
    })),
    { url: `${base}/today`, changeFrequency: 'daily', priority: 0.8, ...pageDate('/today') },
    { url: `${base}/sunset`, changeFrequency: 'daily', priority: 0.6, ...pageDate('/sunset') },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.7, ...withDate(FAQ_CHECKED) },
    { url: `${base}/best`, changeFrequency: 'weekly', priority: 0.8, ...withDate(EAT_CHECKED) },
    ...BEST_LISTS.filter((l) => listSize(l) >= 3).map((l) => ({
      url: `${base}/best/${l.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      ...withDate(l.group === 'do' ? THINGS_VERIFIED : EAT_CHECKED),
    })),
    { url: `${base}/guides`, changeFrequency: 'monthly', priority: 0.8, ...withDate(guidesDate) },
    { url: `${base}/neighborhoods`, changeFrequency: 'monthly', priority: 0.8, ...pageDate('/neighborhoods') },
    { url: `${base}/map`, changeFrequency: 'monthly', priority: 0.7, ...pageDate('/map') },
    { url: `${base}/plan`, changeFrequency: 'monthly', priority: 0.8, ...pageDate('/plan') },
    { url: `${base}/stay`, changeFrequency: 'monthly', priority: 0.6, ...pageDate('/stay') },
    { url: `${base}/weather`, changeFrequency: 'daily', priority: 0.6, ...pageDate('/weather') },
    { url: `${base}/border-wait-times`, changeFrequency: 'hourly', priority: 0.6, ...pageDate('/border-wait-times') },
    { url: `${base}/vote`, changeFrequency: 'daily', priority: 0.8, ...pageDate('/vote') },
    { url: `${base}/vote/results`, changeFrequency: 'weekly', priority: 0.6, ...pageDate('/vote/results') },
    ...RC_LIVE.map((c) => ({ url: `${base}/vote/${c.slug}`, changeFrequency: 'daily' as const, priority: 0.6, ...pageDate('/vote/[category]') })),
    { url: `${base}/venues`, changeFrequency: 'monthly', priority: 0.7, ...withDate(VENUES_CHECKED) },
    ...VENUES.map((v) => ({ url: `${base}/venues/${v.slug}`, changeFrequency: 'monthly' as const, priority: 0.6, ...withDate(VENUES_CHECKED) })),
    { url: `${base}/sports`, changeFrequency: 'weekly', priority: 0.7, ...withDate(SPORTS_CHECKED) },
    { url: `${base}/quiz`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2026-12-28') },
    { url: `${base}/neighborhoods/match`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2026-12-28') },
    { url: `${base}/newsletter`, changeFrequency: 'monthly', priority: 0.5, lastModified: day('2027-01-02') },
    { url: `${base}/partner`, changeFrequency: 'yearly', priority: 0.4, lastModified: day('2027-01-01') },
    { url: `${base}/featured`, changeFrequency: 'monthly', priority: 0.4, lastModified: day('2027-01-01') },
    { url: `${base}/badge`, changeFrequency: 'monthly', priority: 0.4, lastModified: day('2026-12-26') },
    { url: `${base}/submit`, changeFrequency: 'yearly', priority: 0.3, ...pageDate('/submit') },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5, ...pageDate('/about') },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.4, lastModified: day('2027-01-01') },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2, ...pageDate('/privacy') },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2, ...pageDate('/terms') },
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
    // A neighborhood page also lists the places and things to do in its zone,
    // so it is as new as the newest of those or its own text.
    ...detail(
      '/neighborhoods',
      NEIGHBORHOODS.map((n) => ({
        slug: n.slug,
        date: newest([
          PAGE_DATES[`/neighborhoods/${n.slug}`],
          ...PLACES.filter((p) => p.zone === n.zone).map(checkedOn),
          ...THINGS.filter((t) => t.zone === n.zone).map((t) => t.verified ?? THINGS_VERIFIED),
        ]),
      })),
      0.6,
    ),
    ...GUIDES.map((g) => {
      const es = esSlugFor(g.slug);
      return {
        url: `${base}/guides/${g.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        ...withDate(guideDate(g)),
        ...(es ? { alternates: { languages: { en: `${base}/guides/${g.slug}`, es: `${base}/es/guides/${es}` } } } : {}),
      };
    }),
    ...GUIDES_ES.map((g) => ({
      url: `${base}/es/guides/${g.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      ...withDate(guideEsDate(g)),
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
