import type { NewsPost } from '../content/news';
import { getPhoto, type Photo } from '../content/photos';

/**
 * A photo for a news post. Each post has its own lead photo in
 * photos-posts.ts (`news/<slug>`). An older fallback picks one of the site's
 * licensed photos by topic, for a post that has none yet. Cards give the
 * picture empty alt text because the headline sits right beside it, and every
 * page that shows one lists its credit.
 */
const BY_TAG: [RegExp, string][] = [
  [/sun bowl|football|utep|miners/, 'do/utep-miners'],
  [/new year|nye/, 'neighborhoods/downtown'],
  [/christmas|holiday|lights|winterfest|santa/, 'do/san-jacinto-plaza'],
  [/tamale|taco|food hall|kress|brunch|restaurant/, 'neighborhoods/segundo-barrio'],
  [/tramway|hik|mountain|trail|ranger/, 'guides/mountain-day'],
  [/museum|history|art/, 'do/el-paso-museum-of-art'],
  [/monsoon|heat|weather|chile/, 'do/franklin-mountains-state-park'],
  [/border|juarez|bridge/, 'guides/crossing-into-juarez'],
  [/chihuahuas|ballpark|baseball/, 'neighborhoods/downtown'],
  [/county|closure|office/, 'guides/new-to-el-paso'],
];

const BY_CATEGORY: Record<NewsPost['category'], string> = {
  Events: 'guides/downtown-on-foot',
  Food: 'neighborhoods/segundo-barrio',
  Outdoors: 'guides/parks-and-trails',
  Dispatch: 'guides/first-48-hours-in-el-paso',
  'Site Update': 'do/scenic-drive-overlook',
};

/** The photo key for a post: its own `news/<slug>`, else an explicit `photo`, else one matched from its title and tags, else its category's. */
export function postPhotoKey(post: NewsPost): string {
  const own = `news/${post.slug}`;
  if (getPhoto(own)) return own;
  if (post.photo && getPhoto(post.photo)) return post.photo;
  const text = `${post.title} ${post.tags.join(' ')}`.toLowerCase();
  for (const [re, key] of BY_TAG) if (re.test(text) && getPhoto(key)) return key;
  return BY_CATEGORY[post.category];
}

export function postPhoto(post: NewsPost): Photo | undefined {
  return getPhoto(postPhotoKey(post));
}

/** True for a post published or updated within the last `days` days. */
export function isFresh(post: NewsPost, days = 4, now: Date = new Date()): boolean {
  const iso = post.updated ?? post.date;
  const age = (now.getTime() - Date.parse(`${iso}T12:00:00Z`)) / 86_400_000;
  return age <= days;
}

export const CATEGORY_SLUGS: Record<NewsPost['category'], string> = {
  Events: 'events',
  Food: 'food',
  Outdoors: 'outdoors',
  Dispatch: 'dispatch',
  'Site Update': 'site-updates',
};

export function categoryFromSlug(slug: string): NewsPost['category'] | undefined {
  return (Object.entries(CATEGORY_SLUGS) as [NewsPost['category'], string][]).find(([, s]) => s === slug)?.[0];
}
