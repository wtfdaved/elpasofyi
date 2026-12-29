import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Navigation } from 'lucide-react';
import PageHero from '../components/PageHero';
import MapView, { type MapPin } from '../components/MapView';
import { PLACES, type Place } from '../content/places';
import { THINGS, type Thing } from '../content/things-to-do';
import { PINS } from '../content/pins';
import { allMapPins, mapCounts } from '../lib/mappins';
import { mapsUrl, thingMapsUrl } from '../lib/links';

export const metadata: Metadata = {
  title: 'Map of El Paso: Where to Eat, Drink and Go',
  description:
    'El Paso restaurants, bars, coffee shops and attractions from elpaso.fyi, mapped by street address, plus directions to the chains, day trips and big outdoor places a single pin cannot show.',
  alternates: { canonical: '/map' },
};

interface OffMapItem {
  key: string;
  name: string;
  kind: string;
  area: string;
  blurb: string;
  href: string;
  maps: string;
  mapsLabel: string;
}

const GROUPS = [
  {
    id: 'chains',
    title: 'Several locations',
    dek: 'Local chains with more than one spot. Open the map search to find the one closest to you.',
  },
  {
    id: 'daytrips',
    title: 'Day trips',
    dek: 'Worth the drive, and too far out to share a map with the city. The drive time is in each card.',
  },
  {
    id: 'outdoors',
    title: 'Big places, trails and drives',
    dek: 'Parks, roads and districts that cover too much ground for one pin. The map link takes you to the usual way in.',
  },
  {
    id: 'other',
    title: 'Not pinned yet',
    dek: 'We have not matched a street address we trust for these yet, so the map link searches by name instead.',
  },
] as const;

type GroupId = (typeof GROUPS)[number]['id'];

function placeGroup(p: Place): GroupId {
  if (/locations/i.test(p.area)) return 'chains';
  if (p.zone === 'Out of town') return 'daytrips';
  return 'other';
}

/** Districts that are walked rather than visited at one address. */
const OUTDOOR_AREAS = ['downtown-art-district', 'lincoln-park'];

function thingGroup(t: Thing): GroupId {
  if (t.category === 'daytrip') return 'daytrips';
  if (t.category === 'outdoors' || OUTDOOR_AREAS.includes(t.slug)) return 'outdoors';
  return 'other';
}

export default function MapPage() {
  const pins: MapPin[] = allMapPins();
  const counts = mapCounts(pins);

  const off: Record<GroupId, OffMapItem[]> = { chains: [], daytrips: [], outdoors: [], other: [] };
  PLACES.filter((p) => !PINS[`eat/${p.slug}`]).forEach((p) => {
    const g = placeGroup(p);
    off[g].push({
      key: `eat/${p.slug}`,
      name: p.name,
      kind: p.kind,
      area: p.area,
      blurb: p.blurb,
      href: `/eat/${p.slug}`,
      maps: g === 'chains' ? mapsUrl(p.name) : mapsUrl(p.name, p.address),
      mapsLabel: g === 'chains' ? 'Find the closest' : 'Open in Maps',
    });
  });
  THINGS.filter((t) => !PINS[`do/${t.slug}`]).forEach((t) => {
    const g = thingGroup(t);
    off[g].push({
      key: `do/${t.slug}`,
      name: t.name,
      kind: t.kind,
      area: t.area,
      blurb: t.blurb,
      href: `/do/${t.slug}`,
      maps: thingMapsUrl(t),
      mapsLabel: g === 'daytrips' ? 'Directions' : 'Open in Maps',
    });
  });
  const offCount = Object.values(off).reduce((n, list) => n + list.length, 0);

  return (
    <>
      <PageHero
        eyebrow="Map"
        title="El Paso on one map"
        dek="Restaurants, bars, coffee and things to do, mapped by street address. Tap a pin for the listing. The places a pin can't show are below, with directions."
      />

      <div className="container-custom py-14">
        <MapView pins={pins} />
        <p className="mt-4 text-sm text-ink-faint">
          {counts.mapped} of our {counts.listings} listings are on the map
          {counts.spots < counts.mapped ? `, at ${counts.spots} spots (some share an address)` : ''}. Each pin comes from the
          listing&apos;s street address through the US Census Geocoder. Pins show the address, not the front door, so check
          the business before you go.
        </p>

        {offCount > 0 && (
          <section className="mt-16" aria-labelledby="off-map">
            <h2 id="off-map" className="text-2xl sm:text-3xl">
              Off the map, but worth finding
            </h2>
            <p className="mt-2 max-w-2xl text-ink-soft">
              {offCount} places in this guide don&apos;t fit on a pin. Here is what each one is, where it is, and a map link
              that gets you there.
            </p>

            {GROUPS.filter((g) => off[g.id].length > 0).map((g) => (
              <div key={g.id} className="mt-10">
                <h3 className="text-xl">{g.title}</h3>
                <p className="mt-1 max-w-2xl text-sm text-ink-soft">{g.dek}</p>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {off[g.id].map((o) => (
                    <li key={o.key} className="card flex flex-col p-5">
                      <span className="chip self-start">{o.kind}</span>
                      <Link href={o.href} className="mt-3 text-lg font-extrabold leading-snug text-ink hover:text-sun">
                        {o.name}
                      </Link>
                      <p className="mt-1 text-xs text-ink-faint">{o.area}</p>
                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">{o.blurb}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold">
                        <a
                          href={o.maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-teal hover:text-teal-deep"
                        >
                          <Navigation className="h-4 w-4" /> {o.mapsLabel}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        </a>
                        <Link href={o.href} className="text-ink-soft hover:text-sun">
                          Read more →
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
