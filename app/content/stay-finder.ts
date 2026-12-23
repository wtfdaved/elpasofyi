/**
 * What the stay finder on /stay sorts by: the kinds of trip, what each place
 * has, and roughly where each part of town sits on the map.
 *
 * Every feature below comes from the place's own blurb (stays.ts or
 * partner-stays.ts), which was written from its Expedia or Vrbo listing. If a
 * listing did not say it, the place does not get the tag. Nothing here is a
 * price or a rating.
 */

import type { StayAreaKey } from './stay-guide';

export type Feature = 'pets' | 'pool' | 'breakfast' | 'shuttle' | 'kitchen' | 'suites';

export const FEATURE_LABEL: Record<Feature, string> = {
  pets: 'Pets OK',
  pool: 'Pool',
  breakfast: 'Free breakfast',
  shuttle: 'Airport shuttle',
  kitchen: 'Kitchen',
  suites: 'Suites',
};

/** Features by stay id (stays.ts slug or partner-stays.ts id). Houses all have a kitchen: the whole house is yours. */
export const FEATURES: Record<string, Feature[]> = {
  // Downtown
  'hotel-indigo-el-paso': ['pool'],
  'courtyard-downtown': ['pool'],
  'aloft-downtown': ['pets'],
  // UTEP
  'hilton-garden-inn-university': ['pool', 'shuttle', 'pets'],
  // West Side
  'fairfield-west': ['breakfast', 'pool', 'pets'],
  'springhill-west': ['suites', 'breakfast', 'pool', 'pets'],
  'holiday-inn-express-west': ['breakfast', 'pool'],
  'hampton-west': ['breakfast', 'pool', 'shuttle', 'pets'],
  'towneplace-northwest': ['suites', 'breakfast', 'pool', 'pets'],
  'holiday-inn-express-sunland-park': ['breakfast', 'pool'],
  // Airport
  'best-western-airport': ['breakfast', 'shuttle', 'pets'],
  'springhill-airport': ['suites', 'breakfast'],
  'home2-airport': ['suites', 'kitchen', 'breakfast', 'pool', 'shuttle'],
  'hyatt-place-airport': ['breakfast', 'pool', 'shuttle', 'pets'],
  'embassy-suites': ['suites', 'breakfast', 'pool'],
  'residence-inn': ['suites', 'kitchen', 'breakfast', 'pool', 'pets'],
  'everhome-fort-bliss': ['suites', 'kitchen', 'pets'],
  // East Side
  'courtyard-east': ['pool'],
  'hampton-east': ['breakfast', 'pool', 'pets'],
  'holiday-inn-express-loop-375': ['breakfast', 'pool'],
  // Houses (Vrbo)
  'casita-kern': ['kitchen'],
  'kern-beach': ['kitchen', 'pool', 'pets'],
  'sunset-heights-home': ['kitchen', 'pets'],
  'modern-home-northwest': ['kitchen', 'pool', 'pets'],
  'franklin-luxe-oasis': ['kitchen', 'pool'],
  'cielo-vista-pool-home': ['kitchen', 'pool', 'pets'],
  'family-pool-east': ['kitchen', 'pool', 'pets'],
  'cozy-home-east': ['kitchen', 'pets'],
  'la-casita-socorro': ['kitchen', 'pets'],
  'la-casita-915-horizon': ['kitchen'],
};

export interface Trip {
  key: string;
  /** The chip. */
  label: string;
  area: StayAreaKey;
  /** One line on why that part of town, shown above the results. */
  why: string;
  /** Our top pick for this trip, from QUICK_PICKS on the old page. */
  pick?: string;
}

/** "What brings you here?" Each answer points at the part of town closest to it. */
export const TRIPS: Trip[] = [
  {
    key: 'first-visit',
    label: 'First visit',
    area: 'downtown',
    why: 'Downtown is the one part of El Paso you can see on foot: museums, the Plaza Theatre, the ballpark and the walking bridge to Juárez.',
    pick: 'hotel-paso-del-norte',
  },
  {
    key: 'sun-bowl',
    label: 'Sun Bowl or a UTEP game',
    area: 'utep',
    why: 'The stadium and the Don Haskins Center are on the UTEP campus, and Cincinnati Avenue is a short walk up the hill.',
    pick: 'hilton-garden-inn-university',
  },
  {
    key: 'mountains',
    label: 'Hiking the Franklins',
    area: 'west',
    why: 'The West Side is closest to Transmountain Road and the Tom Mays Unit of Franklin Mountains State Park, and every hotel we list here has free breakfast and a pool.',
  },
  {
    key: 'early-flight',
    label: 'An early flight',
    area: 'airport',
    why: 'The airport sits in the middle of the city, and several of the hotels around it run a free shuttle.',
    pick: 'best-western-airport',
  },
  {
    key: 'long-stay',
    label: 'Fort Bliss or a long stay',
    area: 'airport',
    why: 'The airport hotels sit between downtown and Fort Bliss, and the suite hotels here have kitchens for a week or more.',
    pick: 'residence-inn',
  },
  {
    key: 'mission-trail',
    label: 'The Mission Trail',
    area: 'east',
    why: 'The East Side is the closest base for the missions at Ysleta, Socorro and San Elizario, and most of its houses take pets.',
  },
  {
    key: 'different',
    label: 'Something different',
    area: 'sunland',
    why: 'Restored vintage trailers at Ardovino’s, just over the New Mexico line and about 15 minutes from downtown.',
    pick: 'ardovinos-desert-crossing-stay',
  },
];

export type Who = 'any' | 'family' | 'group';

export const WHO: { key: Who; label: string }[] = [
  { key: 'any', label: 'Just me or two' },
  { key: 'family', label: 'Family with kids' },
  { key: 'group', label: 'A group of 8+' },
];

/**
 * Roughly where each part of town's stays are, for the circles on the finder's
 * map. These are drawn around the hotels' streets, not exact addresses; every
 * listing has its own address.
 */
export const AREA_SPOTS: Record<StayAreaKey, { lat: number; lng: number; radius: number }> = {
  downtown: { lat: 31.7598, lng: -106.4885, radius: 900 },
  utep: { lat: 31.7745, lng: -106.507, radius: 1300 },
  west: { lat: 31.85, lng: -106.575, radius: 4200 },
  airport: { lat: 31.795, lng: -106.385, radius: 2600 },
  east: { lat: 31.72, lng: -106.28, radius: 7000 },
  sunland: { lat: 31.7923, lng: -106.5573, radius: 900 },
};

/** Landmarks on the finder's map. Keys are pins in pins.ts, except the airport, which has its own spot. */
export const MAP_LANDMARKS: { pin?: string; name: string; lat?: number; lng?: number }[] = [
  { pin: 'do/san-jacinto-plaza', name: 'San Jacinto Plaza' },
  { pin: 'do/utep-miners', name: 'UTEP and Sun Bowl Stadium' },
  { pin: 'do/franklin-mountains-state-park', name: 'Franklin Mountains State Park' },
  { pin: 'do/el-paso-mission-trail', name: 'The Mission Trail' },
  { name: 'El Paso International Airport', lat: 31.8072, lng: -106.3776 },
  { pin: 'do/el-paso-zoo', name: 'El Paso Zoo' },
];
