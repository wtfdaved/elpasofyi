/**
 * "Hotels near this event" links (Stay22, partner elpasofyi) for the annual
 * calendar, the Happening next cards and the event cards inside event posts.
 *
 * Each annual event is tied to a map pin we already checked (pins.ts) or to
 * the venue's street address from its own site. Events with no single venue
 * (a festival that moves, Fort Bliss, a regional series) get no link, so we
 * never point people at hotels near the wrong place.
 */
import { PINS } from '../content/pins';
import { stay22AddressUrl, stay22NearUrl } from './links';

/** San Jacinto Plaza, the middle of downtown, for downtown events without a pin of their own. */
const DOWNTOWN = { pin: 'do/san-jacinto-plaza', area: 'downtown' };

export const EVENT_STAY_NEAR: Record<string, { pin?: string; address?: string; area: string }> = {
  'chalk-the-block': DOWNTOWN,
  'dia-de-los-muertos': DOWNTOWN,
  winterfest: DOWNTOWN,
  'sun-bowl-parade': DOWNTOWN,
  'sun-bowl-fan-fiesta': DOWNTOWN,
  'new-years-eve-star-drop': DOWNTOWN,
  'chihuahuas-season': DOWNTOWN,
  'locomotive-fc': DOWNTOWN,
  'plaza-classic-film-festival': DOWNTOWN,
  'downtown-artist-farmers-market': DOWNTOWN,
  'sun-bowl': { pin: 'do/utep-miners', area: 'UTEP and the Sun Bowl' },
  'sunland-derby': { pin: 'do/sunland-park-racetrack', area: 'Sunland Park' },
  // The Coliseum's address, as in our venue guide (venues.ts).
  'southwestern-rodeo': { address: '4100 E Paisano Dr, El Paso, TX 79905', area: 'the County Coliseum' },
  'fiesta-de-las-flores': { address: '4100 E Paisano Dr, El Paso, TX 79905', area: 'the County Coliseum' },
};

/** The Stay22 link for hotels near an annual event, or undefined when it has no single venue. */
export function hotelsNearEvent(slug: string): { href: string; area: string } | undefined {
  const near = EVENT_STAY_NEAR[slug];
  if (!near) return undefined;
  const campaign = `event_${slug.replace(/-/g, '_')}`;
  const pin = near.pin ? PINS[near.pin] : undefined;
  const href = pin ? stay22NearUrl(pin.lat, pin.lng, campaign) : near.address ? stay22AddressUrl(near.address, campaign) : undefined;
  return href ? { href, area: near.area } : undefined;
}

/** Hotels near the place an event in a post happens at, from its listing's map pin (/do/x or /eat/x). */
export function hotelsNearPlace(placeHref: string | undefined, campaign: string): string | undefined {
  if (!placeHref) return undefined;
  const m = placeHref.match(/^\/(do|eat)\/([a-z0-9-]+)$/);
  const pin = m ? PINS[`${m[1]}/${m[2]}`] : undefined;
  return pin ? stay22NearUrl(pin.lat, pin.lng, campaign) : undefined;
}

export const HOTEL_LINK_NOTE = 'Hotel links open Booking.com through Stay22. We may earn a commission at no cost to you.';

/** The hotel box on Events posts that don't carry one of their own. Downtown picks, since most events are downtown. */
export const EVENT_POST_STAY_BOX = {
  title: 'Staying over for these events?',
  body: 'Compare hotels for your dates. These three hotels are downtown.',
  picks: ['aloft-downtown', 'courtyard-downtown', 'doubletree-downtown'],
};
