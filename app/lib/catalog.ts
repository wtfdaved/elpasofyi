import { PLACES } from '../content/places';
import { THINGS, DO_LABELS } from '../content/things-to-do';
import { getPhoto } from '../content/photos';

/**
 * Everything a visitor can save to their trip, keyed the same way as photos and
 * pins: `eat/<slug>` or `do/<slug>`. Built from the listings, so it never drifts.
 */
export interface CatalogItem {
  id: string;
  name: string;
  href: string;
  kind: string;
  area: string;
  group: 'eat' | 'do';
  photo?: string;
}

export const CATALOG: CatalogItem[] = [
  ...THINGS.map((t) => ({
    id: `do/${t.slug}`,
    name: t.name,
    href: `/do/${t.slug}`,
    kind: DO_LABELS[t.category],
    area: t.area,
    group: 'do' as const,
    photo: getPhoto(`do/${t.slug}`)?.src,
  })),
  ...PLACES.map((p) => ({
    id: `eat/${p.slug}`,
    name: p.name,
    href: `/eat/${p.slug}`,
    kind: p.kind,
    area: p.area,
    group: 'eat' as const,
  })),
];

/** The listing id for an internal link like `/do/la-nube`, if it is one. */
export function idFromHref(href?: string): string | undefined {
  const m = href?.match(/^\/(eat|do)\/([a-z0-9-]+)$/);
  return m ? `${m[1]}/${m[2]}` : undefined;
}
