/**
 * The words around the stays on /stay: what each part of town is like for a
 * visitor, the quick picks, and the questions people search for.
 *
 * Same rules as the rest of the site: written in our own words, nothing
 * invented. Facts about a property come from stays.ts or partner-stays.ts
 * (each checked on its own listing); facts about getting around come from the
 * sourced guides (getting-around-el-paso, crossing-into-juarez). No prices,
 * no ratings, no dates that can go stale.
 */

import type { PartnerArea } from './partner-stays';

export type StayAreaKey = PartnerArea | 'sunland';

export interface StayArea {
  key: StayAreaKey;
  /** The page anchor, /stay#<id>. */
  id: string;
  /** Short name for the jump links and the table. */
  name: string;
  /** The section heading, written the way people search. */
  heading: string;
  /** Who it suits, in a few words, for the table. */
  bestFor: string;
  /** How you get around from here, in a few words, for the table. */
  around: string;
  intro: string;
  goodFor: string[];
  nearby: { label: string; href: string }[];
  /** Our neighborhood pages for this part of town. */
  neighborhoods: { label: string; href: string }[];
}

export const STAY_AREAS: StayArea[] = [
  {
    key: 'downtown',
    id: 'downtown',
    name: 'Downtown',
    heading: 'Downtown El Paso: the best area for a first visit',
    bestFor: 'First visits, walking, museums, shows',
    around: 'On foot and the streetcar',
    intro:
      'Downtown is the one part of El Paso built for walking. The art and history museums, the Plaza Theatre, the ballpark, San Jacinto Plaza and most of the best restaurants sit within a few blocks of each other, and the walking bridge to Juárez, Paso del Norte, is at the bottom of El Paso Street. Park once and leave the car.',
    goodFor: [
      'A first trip, when you want to see the most without driving',
      'A Chihuahuas game, a show at the Plaza Theatre or an event at the convention center',
      'Walking across to Juárez for the day (read our crossing guide first)',
      'History: four of the downtown hotels here are in buildings from 1912 to 1930',
    ],
    nearby: [
      { label: 'San Jacinto Plaza', href: '/do/san-jacinto-plaza' },
      { label: 'El Paso Museum of Art', href: '/do/el-paso-museum-of-art' },
      { label: 'El Paso Museum of History', href: '/do/el-paso-museum-of-history' },
      { label: 'The Plaza Theatre', href: '/do/plaza-theatre' },
      { label: 'Southwest University Park', href: '/do/southwest-university-park' },
      { label: 'Downtown on foot, our walking route', href: '/guides/downtown-on-foot' },
    ],
    neighborhoods: [
      { label: 'Downtown and Union Plaza', href: '/neighborhoods/downtown' },
      { label: 'Segundo Barrio', href: '/neighborhoods/segundo-barrio' },
      { label: 'Sunset Heights', href: '/neighborhoods/sunset-heights' },
    ],
  },
  {
    key: 'utep',
    id: 'utep',
    name: 'UTEP and Kern Place',
    heading: 'UTEP and Kern Place: where to stay for the Sun Bowl and UTEP games',
    bestFor: 'Sun Bowl, UTEP games, a night out',
    around: 'Walk to campus, streetcar downtown',
    intro:
      'The Sun Bowl stadium and the Don Haskins Center are both on the UTEP campus, and Kern Place, just above it, is where the city goes out: Cincinnati Avenue is a row of bars and patios you can walk between. The streetcar runs from UTEP to downtown, so you can stay here and still spend a day in the museums.',
    goodFor: [
      'Sun Bowl week, Miners football and basketball, and campus events',
      'Groups: two of the houses on this page are in Kern Place, one sleeping 16',
      'A walkable night out on Cincinnati Avenue',
    ],
    nearby: [
      { label: 'UTEP and the Sun Bowl', href: '/do/utep-miners' },
      { label: 'Kern Place and Cincinnati Avenue', href: '/neighborhoods/kern-place' },
      { label: 'Scenic Drive overlook', href: '/do/scenic-drive-overlook' },
    ],
    neighborhoods: [{ label: 'Kern Place and the Cincinnati district', href: '/neighborhoods/kern-place' }],
  },
  {
    key: 'west',
    id: 'west-side',
    name: 'West Side',
    heading: 'West Side and Northwest: best for the mountains and the Upper Valley',
    bestFor: 'Hiking, Transmountain, newer hotels',
    around: 'You will want a car',
    intro:
      'The West Side runs along I-10 and the Upper Valley toward New Mexico, with the Franklin Mountains above it. This is where you stay to be first at the trailhead: the Tom Mays Unit of Franklin Mountains State Park is off Transmountain Road. Every West Side hotel on this page has free breakfast and a pool.',
    goodFor: [
      'An early start in Franklin Mountains State Park',
      'Day trips north to Las Cruces, Mesilla and White Sands',
      'Families who want a pool and free parking',
    ],
    nearby: [
      { label: 'Franklin Mountains State Park', href: '/do/franklin-mountains-state-park' },
      { label: 'Transmountain Road', href: '/do/transmountain-road' },
      { label: 'A mountain day, our route', href: '/guides/mountain-day' },
      { label: 'Mesilla and Las Cruces', href: '/do/mesilla-las-cruces' },
    ],
    neighborhoods: [{ label: 'West Side and Upper Valley', href: '/neighborhoods/west-side-upper-valley' }],
  },
  {
    key: 'airport',
    id: 'airport',
    name: 'Airport',
    heading: 'Near the El Paso airport: best for early flights and Fort Bliss',
    bestFor: 'Early flights, Fort Bliss, long stays',
    around: 'Hotel shuttles, Brio and Route 50',
    intro:
      'El Paso International Airport sits in the middle of the city, between downtown and Fort Bliss, so the hotels around it are a good base for a short trip, a move to the post or a stay of a week or more. Several of them run a free airport shuttle, and the Montana Brio line and Sun Metro Route 50 both stop at the airport.',
    goodFor: [
      'A flight before sunrise or a late arrival',
      'A Fort Bliss move or visit, with kitchens and laundry for longer stays',
      'Families: two-room suites with an indoor pool',
    ],
    nearby: [
      { label: 'Getting around: the airport bus and Brio', href: '/guides/getting-around-el-paso' },
      { label: 'New to El Paso, our guide for movers', href: '/guides/new-to-el-paso' },
    ],
    neighborhoods: [{ label: 'Five Points and Manhattan Heights', href: '/neighborhoods/five-points-manhattan-heights' }],
  },
  {
    key: 'east',
    id: 'east-side',
    name: 'East Side',
    heading: 'East Side, Socorro and Horizon City: best for the Mission Trail',
    bestFor: 'Mission Trail, family houses, pets',
    around: 'You will want a car',
    intro:
      'The East Side spreads out along I-10 and Loop 375 toward Socorro and Horizon City. It is quieter and more residential, and it is the closest base for the Mission Trail, the three old missions at Ysleta, Socorro and San Elizario. Most of the houses here take pets.',
    goodFor: [
      'A morning on the Mission Trail',
      'Families who want a house with a pool or a yard',
      'Bringing the dog',
    ],
    nearby: [
      { label: 'The Mission Trail', href: '/do/el-paso-mission-trail' },
      { label: 'Rio Bosque Wetlands Park', href: '/do/rio-bosque-wetlands-park' },
    ],
    neighborhoods: [
      { label: 'East Side and Far East', href: '/neighborhoods/east-side' },
      { label: 'Lower Valley and Mission Valley', href: '/neighborhoods/lower-valley-mission-valley' },
    ],
  },
  {
    key: 'sunland',
    id: 'sunland-park',
    name: 'Sunland Park, NM',
    heading: 'Just over the line: Sunland Park, New Mexico',
    bestFor: 'Something different',
    around: 'You will want a car',
    intro:
      'About 15 minutes from downtown, across the New Mexico line, is the one stay on this page that is not a hotel or a house: restored vintage trailers on the grounds of Ardovino’s Desert Crossing.',
    goodFor: ['A quiet night out of town that is still close to downtown'],
    nearby: [{ label: 'Sunland Park Racetrack and Casino', href: '/do/sunland-park-racetrack' }],
    neighborhoods: [{ label: 'Across the line: Juárez and Sunland Park', href: '/neighborhoods/across-the-line' }],
  },
];

export interface QuickPick {
  label: string;
  name: string;
  line: string;
  /** An anchor on /stay. */
  href: string;
}

/** "Best for" picks at the top of /stay. Every line is a fact from the property's own listing. */
export const QUICK_PICKS: QuickPick[] = [
  { label: 'First visit', name: 'Hotel Paso del Norte', line: 'The restored 1912 landmark, steps from San Jacinto Plaza.', href: '#hotel-paso-del-norte' },
  { label: 'Budget, downtown', name: 'The Gardner Hotel', line: 'Open since 1922, with hostel-style and private rooms.', href: '#gardner-hotel' },
  { label: 'Sun Bowl and UTEP', name: 'Hilton Garden Inn University', line: 'On University Avenue at the edge of campus, with a free airport shuttle.', href: '#hilton-garden-inn-university' },
  { label: 'Families', name: 'Embassy Suites', line: 'Two-room suites, free breakfast and an indoor pool.', href: '#embassy-suites' },
  { label: 'Big groups', name: 'Kern Beach', line: 'A five-bedroom house near UTEP that sleeps 16.', href: '#kern-beach' },
  { label: 'Early flights', name: 'Best Western Airport', line: 'By the airport, with a free 24-hour shuttle.', href: '#best-western-airport' },
  { label: 'Bringing the dog', name: 'Aloft Downtown', line: 'Dogs up to 40 lbs stay free.', href: '#aloft-downtown' },
  { label: 'A week or longer', name: 'Residence Inn', line: 'Suites with kitchens and free breakfast.', href: '#residence-inn' },
  { label: 'Something different', name: 'Ardovino’s trailers', line: 'Vintage trailers at the New Mexico line.', href: '#ardovinos-desert-crossing-stay' },
];

export interface StayFaq {
  q: string;
  /** Plain text; [label](/path) makes a link on the page and is reduced to its label in the FAQ markup. */
  a: string;
}

/** `minutes` is the walk from the farthest downtown pick to San Jacinto Plaza, worked out from the pins. */
export function stayFaqs(minutes: number): StayFaq[] {
  return [
    {
      q: 'What is the best area to stay in El Paso?',
      a: 'For a first visit, downtown. It is the only part of El Paso you can see on foot, with the museums, the Plaza Theatre, the ballpark and the bridge to Juárez a few blocks apart. Stay near UTEP for the Sun Bowl or a Miners game, by the airport for an early flight or Fort Bliss, on the West Side for the Franklin Mountains, and on the East Side for the Mission Trail.',
    },
    {
      q: 'Is downtown El Paso walkable?',
      a: `Yes, more than anywhere else in the city. Every downtown hotel on this page is within about a ${minutes}-minute walk of San Jacinto Plaza, and the streetcar loops from downtown up to UTEP. See [Downtown on foot](/guides/downtown-on-foot) for a route.`,
    },
    {
      q: 'Where should I stay for the Sun Bowl or a UTEP game?',
      a: 'The stadium is on the UTEP campus, so the closest hotel on our list is the Hilton Garden Inn on University Avenue, at the edge of campus. Groups can rent a house in Kern Place, just above UTEP. Downtown also works: the streetcar runs between downtown and UTEP.',
    },
    {
      q: 'Which El Paso airport hotels have a free shuttle?',
      a: 'On the airport listings we checked, the Best Western Airport Entrada, Hyatt Place Airport and Home2 Suites Airport all offer a free airport shuttle, the Best Western around the clock. So do the Hilton Garden Inn near UTEP and the Hampton Inn on the far West Side. Shuttle hours can change, so confirm with the hotel when you book.',
    },
    {
      q: 'Can I walk to Juárez from my hotel?',
      a: 'From downtown, yes. Paso del Norte, at the foot of downtown, takes people on foot in both directions, and it is the only walking bridge near downtown. Bring a passport or passport card for the way back, and read the State Department travel advisory before you go. Our guide to [crossing into Juárez](/guides/crossing-into-juarez) has the details.',
    },
    {
      q: 'Do I need a car in El Paso?',
      a: 'Not if you stay downtown or near UTEP and keep to the middle of the city: the streetcar links the two, and the Montana Brio and Route 50 reach the airport. For the Franklin Mountains, the Mission Trail or a day trip to White Sands you will want one. See [Getting around El Paso](/guides/getting-around-el-paso).',
    },
    {
      q: 'Which El Paso hotels allow pets?',
      a: 'At Aloft Downtown, dogs up to 40 lbs stay free. Many others on this page take pets for a fee, including the Hilton Garden Inn University, Fairfield Inn and SpringHill Suites on the West Side, Hyatt Place and Residence Inn near the airport, and Hampton Inn East. Several of the houses take pets too. Check the pet rules on the listing before you book.',
    },
    {
      q: 'Should I rent a house instead of a hotel?',
      a: 'For a family or a group, often. A house gives everyone a kitchen and a place to sit together, and the ones on this page sleep from 4 to 16. Check the listing for cleaning fees, pool heating charges and house rules before you book.',
    },
    {
      q: 'Does elpaso.fyi earn money from these links?',
      a: 'Some of them. The booking buttons are affiliate links to Booking.com (through Stay22), Expedia and Vrbo. If you book through one we may earn a commission, at no cost to you. It never changes which places we list, and you can always book direct with the hotel.',
    },
  ];
}

/** Guide slug → where on /stay its readers should look. Used on guide pages. */
export const STAY_FOR_GUIDE: Record<string, { href: string; line: string }> = {
  'first-48-hours-in-el-paso': { href: '/stay#downtown', line: 'Much of this weekend is downtown or a short drive from it, so a downtown hotel saves you the most time.' },
  'downtown-on-foot': { href: '/stay#downtown', line: 'Every downtown hotel we list is a short walk from this route.' },
  'tex-mex-crawl': { href: '/stay#downtown', line: 'Downtown is central to every stop on this crawl, and the easiest place to leave the car.' },
  'mountain-day': { href: '/stay#west-side', line: 'West Side hotels are the closest to the trailheads off Transmountain Road.' },
  'parks-and-trails': { href: '/stay#west-side', line: 'For an early start in the Franklin Mountains, stay on the West Side.' },
  'free-things-to-do-in-el-paso': { href: '/stay#downtown', line: 'The free art and history museums are downtown, a short walk from every downtown hotel we list.' },
  'crossing-into-juarez': { href: '/stay#downtown', line: 'Paso del Norte, the bridge you can walk, is at the foot of downtown.' },
  'getting-around-el-paso': { href: '/stay#airport', line: 'Flying in late or out early? Several airport hotels run a free shuttle.' },
  'el-paso-with-kids': { href: '/stay#rentals', line: 'Suites with pools and whole houses with yards, sorted by how many they sleep.' },
  'weather-and-when-to-visit': { href: '/stay', line: 'Which part of town suits your trip, and the hotels and houses we would book there.' },
  'el-paso-airport-guide': { href: '/stay#airport', line: 'Early flight? The airport-area hotels are minutes from the terminal, and several run a free shuttle.' },
  'hidden-gems-el-paso': { href: '/stay#downtown', line: 'Half of these stops are downtown or a short drive from it, so a downtown hotel puts you closest.' },
  'new-to-el-paso': { href: '/stay#airport', line: 'Still house hunting? The airport and Fort Bliss hotels have kitchens for longer stays.' },
};

/** Neighborhood slug → its part of /stay. */
export const STAY_FOR_NEIGHBORHOOD: Record<string, string> = {
  downtown: '/stay#downtown',
  'segundo-barrio': '/stay#downtown',
  'sunset-heights': '/stay#downtown',
  'kern-place': '/stay#utep',
  'west-side-upper-valley': '/stay#west-side',
  'five-points-manhattan-heights': '/stay#airport',
  northeast: '/stay#airport',
  'east-side': '/stay#east-side',
  'lower-valley-mission-valley': '/stay#east-side',
  'across-the-line': '/stay#sunland-park',
};
