import type { MapPin } from '../components/MapView';
import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';
import { PINS } from '../content/pins';

/** Every listing with a geocoded street address, ready for MapView. */
export function allMapPins(): MapPin[] {
  return [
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
}
