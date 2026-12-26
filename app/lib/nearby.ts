/** What is close to a pinned place, by straight-line distance between map pins. */

import { PINS, type Pin } from '../content/pins';
import { PLACES, type Place } from '../content/places';
import { THINGS, type Thing } from '../content/things-to-do';
import { STAYS, type Stay } from '../content/stays';

/** Straight-line miles between two pins. Driving is always farther. */
export function milesBetween(a: Pin, b: Pin): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "0.3 mi", "2 mi" — short labels for a card. */
export function milesLabel(mi: number): string {
  if (mi < 0.1) return 'Same block';
  return mi < 0.95 ? `${mi.toFixed(1)} mi` : `${Math.round(mi)} mi`;
}

export interface Near<T> {
  item: T;
  pin: Pin;
  miles: number;
}

function nearest<T>(from: Pin, items: T[], key: (t: T) => string, skip: string, max: number, within: number): Near<T>[] {
  return items
    .map((item) => {
      const k = key(item);
      const pin = PINS[k];
      return k !== skip && pin ? { item, pin, miles: milesBetween(from, pin) } : null;
    })
    .filter((n): n is Near<T> => n !== null && n.miles <= within)
    .sort((a, b) => a.miles - b.miles)
    .slice(0, max);
}

/** Nearby places to eat, things to do and hotels for one eats listing, closest first. */
export function nearbyFor(place: Place) {
  const self = `eat/${place.slug}`;
  const pin = PINS[self];
  if (!pin) return null;
  return {
    pin,
    eat: nearest<Place>(pin, PLACES, (p) => `eat/${p.slug}`, self, 4, 5),
    doThings: nearest<Thing>(pin, THINGS, (t) => `do/${t.slug}`, '', 3, 10),
    stays: nearest<Stay>(pin, STAYS, (s) => `stay/${s.slug}`, '', 2, 5),
  };
}
