/** Distances between pinned places. Straight-line only: real routes run longer. */

export interface LatLng {
  lat: number;
  lng: number;
}

/** Great-circle distance in miles. */
export function milesBetween(a: LatLng, b: LatLng): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * A rough walking time: straight-line distance stretched by a third for the
 * street grid, at an easy 3 miles an hour, rounded up to whole minutes.
 */
export function walkMinutes(a: LatLng, b: LatLng): number {
  return Math.max(1, Math.ceil(((milesBetween(a, b) * 1.33) / 3) * 60));
}

/** "2 min walk", or "1.4 miles" once it is past a comfortable walk. */
export function walkLabel(a: LatLng, b: LatLng): string {
  const m = walkMinutes(a, b);
  if (m <= 25) return `${m} min walk`;
  const mi = milesBetween(a, b);
  return `${mi < 10 ? mi.toFixed(1) : Math.round(mi)} miles`;
}
