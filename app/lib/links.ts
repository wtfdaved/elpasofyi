/** Small helpers for outbound links. */

import { SITE } from '../content/site';

/** A maps search URL that works on desktop and both mobile platforms. */
export function mapsUrl(name: string, address?: string, city = 'El Paso', state = 'TX'): string {
  const query = [name, address, `${city}, ${state}`].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** A maps link for a things-to-do listing, in its own town when it is outside El Paso. */
export function thingMapsUrl(t: {
  name: string;
  mapsName?: string;
  mapsAddress?: string;
  mapsCity?: string;
  mapsState?: string;
}): string {
  return mapsUrl(t.mapsName ?? t.name, t.mapsAddress, t.mapsCity ?? 'El Paso', t.mapsState ?? 'TX');
}

/** "elemirestaurant.com" from a full URL, for link labels. */
export function prettyHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** "September 21, 2026" from an ISO date, without timezone drift. */
export function longDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * A Stay22 "Allez" link that opens the hotel on a booking site with our
 * affiliate ID, so a booking credits elpaso.fyi. Docs: dev.stay22.com/docs/allez/parameters
 */
export function stay22Url(opts: { hotelname: string; address: string; campaign: string }): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({ aid: SITE.stay22.aid, hotelname: opts.hotelname, address: opts.address, campaign: opts.campaign });
  return `https://www.stay22.com/allez/roam?${q.toString()}`;
}

/** Tours and experiences in El Paso on Booking.com, through our Stay22 ID. Checked Dec 19, 2026: lands on Booking.com's El Paso experiences list. */
export function stay22ToursUrl(campaign: string): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({ aid: SITE.stay22.aid, category: 'activity', address: 'El Paso, TX', campaign });
  return `https://www.stay22.com/allez/booking?${q.toString()}`;
}

/** Rental cars at El Paso International Airport on Booking.com, through our Stay22 ID. Checked Dec 19, 2026: lands on an ELP pickup search. */
export function stay22CarsUrl(campaign: string): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({
    aid: SITE.stay22.aid,
    category: 'car',
    address: 'El Paso International Airport, El Paso, TX',
    campaign,
  });
  return `https://www.stay22.com/allez/booking?${q.toString()}`;
}

/** Every stay in El Paso on Booking.com, through our Stay22 ID. Checked Dec 19, 2026: lands on Booking.com's El Paso city results. */
export function stay22CityUrl(campaign: string): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({ aid: SITE.stay22.aid, address: 'El Paso, TX', campaign });
  return `https://www.stay22.com/allez/booking?${q.toString()}`;
}

/**
 * A Viator page with our partner ID, so a booking credits elpaso.fyi.
 * `path` is a viator.com path such as "/El-Paso/d50135-ttd" or a "/tours/..." product path.
 */
export function viatorUrl(path: string, campaign: string): string | undefined {
  if (!SITE.viator.pid) return undefined;
  const q = new URLSearchParams({ pid: SITE.viator.pid, mcid: SITE.viator.mcid, medium: 'link', campaign });
  return `https://www.viator.com${path}?${q.toString()}`;
}

/** Every tour and experience in El Paso on Viator. Checked Dec 22, 2026: lands on the El Paso list (21 results). */
export function viatorToursUrl(campaign: string): string | undefined {
  return viatorUrl('/El-Paso/d50135-ttd', campaign);
}

/**
 * Hotels around one spot on Booking.com, through our Stay22 ID. Checked Dec 26, 2026:
 * Stay22 sends a lat/lng to Booking.com's search results for that point, with our affiliate tag.
 */
export function stay22NearUrl(lat: number, lng: number, campaign: string): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({ aid: SITE.stay22.aid, lat: lat.toFixed(5), lng: lng.toFixed(5), campaign });
  return `https://www.stay22.com/allez/booking?${q.toString()}`;
}

/** Hotels around a street address on Booking.com, through our Stay22 ID (same search as stay22CityUrl, for one address). */
export function stay22AddressUrl(address: string, campaign: string): string | undefined {
  if (!SITE.stay22.aid) return undefined;
  const q = new URLSearchParams({ aid: SITE.stay22.aid, address, campaign });
  return `https://www.stay22.com/allez/booking?${q.toString()}`;
}

/** Driving directions to a place in Google Maps, on any device. */
export function directionsUrl(name: string, address?: string, city = 'El Paso', state = 'TX'): string {
  const dest = [name, address, `${city}, ${state}`].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

/** "tel:+19155668418" from "(915) 566-8418". */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}
