import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';
import { SITE } from '../content/site';

/**
 * The free "Featured on elpaso.fyi" badge.
 *
 * Any place on the Eat or Do lists can put the badge on its website or post it
 * on social media. The badge links back to that place's own page here, so their
 * fans land on the guide. It is free, it is never sold, and it does not change
 * where a place sits on a list. A place that leaves the lists loses its badge
 * page, because the list below is built from the listings themselves.
 *
 * The paid sponsor card (see /featured and content/sponsors.ts) is a separate
 * thing. Paying for that card does not earn a badge.
 */

export type BadgeGroup = 'eat' | 'do';
export type BadgeTheme = 'light' | 'dark';

export interface BadgeTarget {
  group: BadgeGroup;
  slug: string;
  name: string;
  kind: string;
  area: string;
  /** The listing on the site, like /eat/district-coffee-co. */
  listing: string;
  /** Where this place gets its badge, like /badge/eat/district-coffee-co. */
  kit: string;
}

export const BADGE_TARGETS: BadgeTarget[] = [
  ...PLACES.map((p) => ({
    group: 'eat' as const,
    slug: p.slug,
    name: p.name,
    kind: p.kind,
    area: p.area,
    listing: `/eat/${p.slug}`,
    kit: `/badge/eat/${p.slug}`,
  })),
  ...THINGS.map((t) => ({
    group: 'do' as const,
    slug: t.slug,
    name: t.name,
    kind: t.kind,
    area: t.area,
    listing: `/do/${t.slug}`,
    kit: `/badge/do/${t.slug}`,
  })),
].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

export function getBadgeTarget(group: BadgeGroup, slug: string): BadgeTarget | undefined {
  return BADGE_TARGETS.find((t) => t.group === group && t.slug === slug);
}

/**
 * The link a badge points to: the place's own listing, tagged so Google
 * Analytics shows these visits under Traffic acquisition with the source
 * featured_badge (campaign "badge"), and the place in the content column.
 */
export function badgeHref(target: BadgeTarget, medium: 'website' | 'social' = 'website'): string {
  const q = new URLSearchParams({
    utm_source: 'featured_badge',
    utm_medium: medium,
    utm_campaign: 'badge',
    utm_content: `${target.group}-${target.slug}`,
  });
  return `${SITE.url}${target.listing}?${q.toString()}`;
}

/** The short, readable address to print in a post: elpaso.fyi/eat/slug. */
export function shortListing(target: BadgeTarget): string {
  return `${SITE.domain}${target.listing}`;
}

/** Web badge size, in CSS pixels. The PNG copies are drawn at twice this. */
export const WEB_BADGE = { width: 220, height: 64 } as const;

export const BADGE_COLORS = {
  light: { bg: '#FFFFFF', border: '#E4E0D8', eyebrow: '#B5462A', word: '#17201F' },
  dark: { bg: '#17201F', border: '#17201F', eyebrow: '#E0A43B', word: '#FFFFFF' },
} as const;

/**
 * The site's mark (header logo, favicon, app icon, badges): the night sky of
 * the dark sections, the Franklins in the site's teal and terracotta, and the
 * Star on the Mountain in gold. Colors are the palette in tailwind.config.ts.
 */
export const MARK = {
  sky: '#17201F',
  backRidge: '#0B6B6A',
  ridge: '#B5462A',
  star: '#E0A43B',
  backRidgePath: 'M0 64 L0 41 L12 34 L22 40 L34 23 L46 37 L56 31 L64 36 L64 64 Z',
  ridgePath: 'M0 64 L0 51 L14 44 L28 52 L42 42 L54 49 L64 45 L64 64 Z',
  starPath: 'M34 6 L35.8 11 L41.1 11.2 L36.9 14.5 L38.4 19.6 L34 16.6 L29.6 19.6 L31.1 14.5 L26.9 11.2 L32.2 11 Z',
} as const;

/** The mark as a stand-alone 64 x 64 SVG (public/favicon.svg is this file). */
export function markSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="${MARK.sky}"/>
  <path d="${MARK.backRidgePath}" fill="${MARK.backRidge}"/>
  <path d="${MARK.ridgePath}" fill="${MARK.ridge}"/>
  <path d="${MARK.starPath}" fill="${MARK.star}"/>
</svg>
`;
}

/**
 * The web badge as a stand-alone SVG file. It is shown through an <img> tag on
 * other people's sites, where our web font can't load, so the text falls back
 * to the reader's own system font. The layout leaves room for that.
 */
export function webBadgeSvg(theme: BadgeTheme): string {
  const c = BADGE_COLORS[theme];
  const { width: w, height: h } = WEB_BADGE;
  const font = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Featured on elpaso.fyi">
  <title>Featured on elpaso.fyi</title>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${c.bg}" stroke="${c.border}"/>
  <svg x="8" y="8" width="48" height="48" viewBox="0 0 64 64">
    <clipPath id="m"><rect width="64" height="64" rx="14"/></clipPath>
    <g clip-path="url(#m)">
      <rect width="64" height="64" fill="${MARK.sky}"/>
      <path d="${MARK.backRidgePath}" fill="${MARK.backRidge}"/>
      <path d="${MARK.ridgePath}" fill="${MARK.ridge}"/>
      <path d="${MARK.starPath}" fill="${MARK.star}"/>
    </g>
  </svg>
  <text x="68" y="27" font-family="${font}" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${c.eyebrow}">FEATURED ON</text>
  <text x="67" y="49" font-family="${font}" font-size="22" font-weight="800" fill="${c.word}">elpaso.fyi</text>
</svg>
`;
}

/** The HTML a place pastes into its site to show the badge. */
export function embedCode(target: BadgeTarget, theme: BadgeTheme): string {
  const { width, height } = WEB_BADGE;
  return `<a href="${badgeHref(target)}" target="_blank" rel="noopener" title="${escapeAttr(
    `${target.name} on elpaso.fyi`,
  )}"><img src="${SITE.url}/badge/${theme}.svg" alt="Featured on elpaso.fyi" width="${width}" height="${height}" style="border:0;max-width:100%;height:auto"></a>`;
}

/** A ready caption for a post that shares the badge. */
export function captionFor(target: BadgeTarget): string {
  return `We're featured on elpaso.fyi, the independent guide to El Paso. See what they say about ${target.name}: ${shortListing(target)}`;
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
