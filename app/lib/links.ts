/** Small helpers for outbound links. */

import { SITE } from '../content/site';

/** A maps search URL that works on desktop and both mobile platforms. */
export function mapsUrl(name: string, address?: string): string {
  const query = [name, address, 'El Paso, TX'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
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
