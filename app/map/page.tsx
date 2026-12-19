import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../components/PageHero';
import MapView, { type MapPin } from '../components/MapView';
import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';
import { PINS, PINS_CHECKED } from '../content/pins';
import { longDate } from '../lib/links';

export const metadata: Metadata = {
  title: 'Map of El Paso: Where to Eat, Drink and Go',
  description:
    'Every El Paso restaurant, bar, coffee shop and attraction on elpaso.fyi with a street address, on one map. Tap a pin for the full listing.',
  alternates: { canonical: '/map' },
};

export default function MapPage() {
  const pins: MapPin[] = [
    ...PLACES.flatMap((p) => {
      const pin = PINS[`eat/${p.slug}`];
      return pin
        ? [{ key: `eat/${p.slug}`, group: 'eat' as const, name: p.name, kind: p.kind, href: `/eat/${p.slug}`, address: pin.matched, lat: pin.lat, lng: pin.lng }]
        : [];
    }),
    ...THINGS.flatMap((t) => {
      const pin = PINS[`do/${t.slug}`];
      return pin
        ? [{ key: `do/${t.slug}`, group: 'do' as const, name: t.name, kind: t.kind, href: `/do/${t.slug}`, address: pin.matched, lat: pin.lat, lng: pin.lng }]
        : [];
    }),
  ];

  const offMap = [
    ...PLACES.filter((p) => !PINS[`eat/${p.slug}`]).map((p) => ({ name: p.name, href: `/eat/${p.slug}`, area: p.area })),
    ...THINGS.filter((t) => !PINS[`do/${t.slug}`]).map((t) => ({ name: t.name, href: `/do/${t.slug}`, area: t.area })),
  ];

  return (
    <>
      <PageHero
        eyebrow="Map"
        title="El Paso on one map"
        dek="Restaurants, bars, coffee and the places worth the drive, pinned by street address. Tap a pin for the listing."
      />

      <div className="container-custom py-14">
        <MapView pins={pins} />
        <p className="mt-4 text-sm text-ink-faint">
          {pins.length} pins, placed from each listing&apos;s street address with the US Census Geocoder on{' '}
          {longDate(PINS_CHECKED)}. Pins show the address, not the front door, so check the business before you go.
        </p>

        {offMap.length > 0 && (
          <section className="mt-12 max-w-3xl">
            <h2 className="text-2xl">Not on the map</h2>
            <p className="mt-2 text-ink-soft">
              These have several locations, cover a wide area, are a day trip away, or have no street address we could
              match.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {offMap.map((o) => (
                <li key={o.href} className="text-[0.95rem]">
                  <Link href={o.href} className="font-medium text-ink hover:text-sun">
                    {o.name}
                  </Link>
                  <span className="text-ink-faint"> · {o.area}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
