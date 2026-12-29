/**
 * What the trip planner needs to know about each place: which days it is open,
 * which part of the day it suits, and which meals a restaurant serves.
 *
 * Every entry was read off the place's own site, or its Visit El Paso listing,
 * on OPEN_DAYS_CHECKED. The planner uses these only to avoid sending people to
 * a locked door; the site still does not print hours as fact. A place with no
 * entry here is never scheduled by the planner.
 *
 * Days are numbered like JavaScript's Date: 0 is Sunday, 6 is Saturday.
 */

export const OPEN_DAYS_CHECKED = '2026-12-19';

/**
 * When the holiday closures in `closed` and `dateNotes` were last read off
 * each place's own page.
 */
export const CLOSED_DATES_CHECKED = '2026-12-27';

/** Christmas Day and New Year's Day, as month-day keys. */
const XMAS = '12-25';
const NEW_YEAR = '01-01';

const ALL = [0, 1, 2, 3, 4, 5, 6];
const TUE_SAT = [2, 3, 4, 5, 6];
const TUE_SUN = [0, 2, 3, 4, 5, 6];
const WED_SUN = [0, 3, 4, 5, 6];
const MON_SAT = [1, 2, 3, 4, 5, 6];
/** An open-air place, road or town with no closing day to check. */
const PUBLIC = 'Open-air place with no closing day';

export type Slot = 'morning' | 'afternoon' | 'any' | 'sunset' | 'allday';

export interface Visit {
  open: number[];
  /** The part of the day it suits best. */
  slot: Slot;
  /** Roughly how long a visit takes, in hours. */
  hours: number;
  kids: boolean;
  /** Not for kids: 21+ or adults-first. */
  adults?: boolean;
  indoor: boolean;
  source: string;
  /** A short planning note shown with the stop. */
  note?: string;
  /** Month-day dates ("12-25") it is closed every year, whatever the weekday. */
  closed?: string[];
  /** Exact dates ("2026-12-30") it is closed once, for a holiday schedule that may change next year. */
  closedOn?: string[];
  /** A note for one month-day date, shown in place of `note` that day. */
  dateNotes?: Record<string, string>;
  /** A note for one exact date ("2026-12-31"), shown in place of `dateNotes` and `note` that day. */
  dateNotesOn?: Record<string, string>;
  /** Exact dates the planner won't schedule it (a special event day), though it may be open. */
  plannerAvoidOn?: string[];
}

/** Keyed by things-to-do slug. */
export const VISITS: Record<string, Visit> = {
  'franklin-mountains-state-park': {
    open: ALL, slot: 'morning', hours: 3, kids: true, indoor: false,
    source: 'https://tpwd.texas.gov/state-parks/franklin-mountains',
    note: 'Start early and carry plenty of water. Day-use fee at the gate.',
  },
  'mckelligon-canyon': {
    open: ALL, slot: 'morning', hours: 1.5, kids: true, indoor: false,
    source: PUBLIC,
  },
  'scenic-drive-overlook': {
    open: ALL, slot: 'sunset', hours: 0.5, kids: true, indoor: false,
    source: PUBLIC,
  },
  'transmountain-road': {
    open: ALL, slot: 'any', hours: 0.5, kids: true, indoor: false,
    source: PUBLIC,
  },
  'el-paso-mission-trail': {
    open: ALL, slot: 'morning', hours: 3, kids: true, indoor: false,
    source: 'https://www.nps.gov/places/ysleta-mission.htm',
    note: 'These are working churches, so step quietly during services.',
  },
  'rio-bosque-wetlands-park': {
    open: ALL, slot: 'morning', hours: 1.5, kids: true, indoor: false,
    source: 'https://www.utep.edu/cerm/rio-bosque/location-and-hours.html',
    note: 'Open dawn to dusk every day, per UTEP.',
  },
  'concordia-cemetery': {
    open: ALL, slot: 'any', hours: 1, kids: true, indoor: false,
    source: 'https://concordiacemetery.org/',
  },
  'chamizal-national-memorial': {
    open: TUE_SAT, slot: 'any', hours: 1.5, kids: true, indoor: true,
    source: 'https://www.visitelpaso.com/places/chamizal-national-memorial',
    // NPS compendium: the entire memorial is closed on Thanksgiving, Christmas and New Year's Day.
    closed: [XMAS, NEW_YEAR],
  },
  'lincoln-park': {
    open: ALL, slot: 'any', hours: 0.75, kids: true, indoor: false,
    source: PUBLIC,
  },
  'el-paso-zoo': {
    open: WED_SUN, slot: 'morning', hours: 3, kids: true, indoor: false,
    source: 'https://www.elpasozoo.org/visit/plan-your-visit',
    note: 'Last admission is an hour before closing. The playground and carousel are closed for repairs.',
    // Closed Thanksgiving Day, Christmas Day and New Year's Day, per the zoo.
    closed: [XMAS, NEW_YEAR],
  },
  'el-paso-museum-of-art': {
    open: WED_SUN, slot: 'any', hours: 1.5, kids: true, indoor: true,
    source: 'https://epma.art/visit',
    // Closed on all major holidays, per epma.art/visit.
    closed: [XMAS, NEW_YEAR],
  },
  'el-paso-museum-of-history': {
    // Wednesday to Saturday 10 a.m. to 6 p.m., Sunday 11 a.m. to 3 p.m., per its visit page (checked Dec 24, 2026).
    open: WED_SUN, slot: 'any', hours: 1.5, kids: true, indoor: true,
    source: 'https://epmuseumofhistory.org/visit/plan-your-visit',
    // Closed on City holidays; the city closes on Dec 25 and Jan 1.
    closed: [XMAS, NEW_YEAR],
  },
  'mexican-american-cultural-center': {
    open: WED_SUN, slot: 'any', hours: 1, kids: true, indoor: true,
    source: 'https://www.epmacc.org/plan-your-visit',
    // A City museum: the City's Dec 23, 2026 holiday schedule closes it on Dec 25 and Jan 1.
    closed: [XMAS, NEW_YEAR],
  },
  'el-paso-holocaust-museum': {
    open: TUE_SAT, slot: 'afternoon', hours: 1, kids: false, indoor: true,
    source: 'https://elpasoholocaustmuseum.org/?p=60',
    // Its holiday list includes Christmas Eve, Christmas Day, New Year's Eve and New Year's Day.
    closed: ['12-24', XMAS, '12-31', NEW_YEAR],
  },
  'la-nube': {
    // la-nube.org/visit-us/hours-and-location, checked Dec 28, 2026: Sun 12-5, Mon-Thu 10-5,
    // Fri closed, Sat 11-5 (members and sensory hour first on Sat and Sun mornings).
    open: [0, 1, 2, 3, 4, 6], slot: 'afternoon', hours: 2.5, kids: true, indoor: true,
    source: 'https://la-nube.org/visit-us/hours-and-location',
    note: 'Closed Fridays. Opens at noon on Sundays and 11 a.m. on Saturdays, and closes at 5 p.m.',
    // Thu Dec 31, 2026 is the Noon Time New Year special event, with no posted holiday hours or price,
    // so the planner leaves it off that day and the Today page points to the event instead.
    plannerAvoidOn: ['2026-12-31'],
    dateNotesOn: {
      '2026-12-31':
        "Today is La Nube's Noon Time New Year special event (see our New Year's Eve guide). La Nube hasn't posted holiday hours or a price, so check its calendar before you go.",
    },
  },
  'san-jacinto-plaza': {
    open: ALL, slot: 'any', hours: 0.5, kids: true, indoor: false,
    source: 'https://visitelpaso.com/places/san-jacinto-plaza',
  },
  'downtown-art-district': {
    open: ALL, slot: 'any', hours: 1.5, kids: true, indoor: false,
    source: PUBLIC,
  },
  'centennial-museum': {
    open: MON_SAT, slot: 'afternoon', hours: 1.5, kids: true, indoor: true,
    source: 'https://www.utep.edu/centennial-museum',
    note: 'The museum also closes on UTEP home football game days. The desert gardens outside are open dawn to dusk.',
    // The museum and the Lhakhang are closed Dec 23, 2026 through Jan 4, 2027 for winter break,
    // per the banner on utep.edu/centennial-museum (checked Dec 27, 2026). The gardens stay dawn to dusk.
    closedOn: [
      '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27',
      '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01',
      '2027-01-02', '2027-01-03', '2027-01-04',
    ],
  },
  'utep-miners': {
    open: ALL, slot: 'any', hours: 1, kids: true, indoor: false,
    source: 'https://visitelpaso.com/places/sun-bowl-stadium',
  },
  'el-paso-museum-of-archaeology': {
    open: TUE_SAT, slot: 'any', hours: 1, kids: true, indoor: true,
    source: 'https://epmarch.org/about/plan-your-visit',
    // Closed on City holidays; the city closes on Dec 25 and Jan 1.
    closed: [XMAS, NEW_YEAR],
  },
  'national-border-patrol-museum': {
    open: TUE_SAT, slot: 'any', hours: 1, kids: true, indoor: true,
    source: 'https://borderpatrolmuseum.com',
    // Closed Dec 24-26 for Christmas and Dec 30-Jan 1 for New Year's this season, per the museum (checked Dec 26, 2026).
    closedOn: ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-30', '2026-12-31', '2027-01-01'],
  },
  'zin-valle-vineyards': {
    open: WED_SUN, slot: 'afternoon', hours: 1.5, kids: false, adults: true, indoor: false,
    source: 'https://oldsite.visitelpaso.com/places/zin-valle-vineyards',
  },
  'white-sands-national-park': {
    open: ALL, slot: 'allday', hours: 8, kids: true, indoor: false,
    source: 'https://www.nps.gov/whsa/planyourvisit/hours.htm',
    note: 'Missile tests next door can close the park road for up to three hours. The park asks visitors to check its closure page the day before. Drive or arrange your own ride: no public transportation serves the park, rideshares generally won\u2019t pick you up there, and there is no electric car charging, so arrive fully charged.',
    // Open daily except Thanksgiving and Christmas Day, per nps.gov.
    closed: [XMAS],
  },
  'mesilla-las-cruces': {
    open: ALL, slot: 'allday', hours: 5, kids: true, indoor: false,
    source: PUBLIC,
  },
  'guadalupe-mountains': {
    open: ALL, slot: 'allday', hours: 9, kids: false, indoor: false,
    source: PUBLIC,
    // NPS compendium: the park is open every day, but Pine Springs Visitor Center
    // closes on Thanksgiving, Christmas Day and New Year's Day.
    dateNotes: {
      [XMAS]: 'The park and its trails are open today, but Pine Springs Visitor Center is closed, so bring everything you need.',
      [NEW_YEAR]: 'The park and its trails are open today, but Pine Springs Visitor Center is closed, so bring everything you need.',
    },
  },
};

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'drinks';

export interface Eatery {
  /** Days each meal is served. */
  serves: Partial<Record<Meal, number[]>>;
  adults?: boolean;
  source: string;
}

/** Keyed by eat slug. */
export const EATERIES: Record<string, Eatery> = {
  'l-and-j-cafe': { serves: { lunch: ALL, dinner: MON_SAT }, source: 'https://www.landjcafe.com' },
  'kikis-restaurant-bar': { serves: { lunch: [0, 1, 3, 4, 5, 6], dinner: [0, 1, 3, 4, 5, 6] }, source: 'https://kikisrestaurant.com' },
  'cafe-central': { serves: { lunch: MON_SAT, dinner: MON_SAT }, source: 'https://cafecentral.com' },
  'anson-11': { serves: { lunch: ALL, dinner: ALL }, source: 'https://anson11.com' },
  'oak-and-antler': { serves: { dinner: TUE_SAT }, adults: true, source: 'https://oaknantler.com' },
  'west-texas-chophouse': { serves: { lunch: ALL, dinner: ALL }, source: 'https://westtexaschophouse.com' },
  'ardovinos-desert-crossing': { serves: { breakfast: [0, 6], dinner: [4, 5, 6] }, source: 'https://ardovinos.com' },
  'cattlemans-steakhouse': { serves: { lunch: [0, 6], dinner: [0, 2, 3, 4, 5, 6] }, source: 'https://cattlemanssteakhouse.com' },
  'the-tiki-room': { serves: { drinks: TUE_SUN }, adults: true, source: 'https://www.thetikiroomep.com' },
  'the-berkeley': { serves: { drinks: ALL }, adults: true, source: 'https://berkeleylounge.com' },
  'the-hoppy-monk': { serves: { drinks: WED_SUN }, adults: true, source: 'https://thehoppymonk.com/elpaso/' },
  'mountain-star-brewing': { serves: { drinks: WED_SUN }, adults: true, source: 'https://www.mountainstarbrewingcompany.com' },
  'savage-goods': { serves: { breakfast: WED_SUN, lunch: WED_SUN }, source: 'https://savagegoods.com' },
  'salt-and-honey': { serves: { breakfast: ALL, lunch: ALL }, source: 'https://www.saltandhoneyep.com' },
  'lucys-cafe': { serves: { breakfast: ALL, lunch: ALL, dinner: ALL }, source: 'https://visitelpaso.com/places/lucy-s-restaurant' },
  'state-line': { serves: { lunch: ALL, dinner: ALL }, source: 'https://countyline.com/state-line-el-paso-tx/' },
  'cafe-mayapan': { serves: { breakfast: [6], lunch: MON_SAT }, source: 'https://visitelpaso.com/places/cafe-mayapan' },
  'ripe-eatery': { serves: { breakfast: [0, 6], lunch: [1, 2, 3, 4, 5], dinner: MON_SAT }, source: 'https://visitelpaso.com/places/ripe-eatery' },
  taconeta: { serves: { lunch: TUE_SUN, dinner: TUE_SAT }, source: 'https://visitelpaso.com/places/taconeta' },
  'kress-market': { serves: { lunch: ALL, dinner: ALL }, source: 'https://incredibletexas.com/kress-market-el-paso/ (The Diner at Kress, open daily; other counters vary)' },
  'the-tap': { serves: { lunch: ALL, dinner: ALL, drinks: ALL }, source: 'https://visitelpaso.com/places/the-tap' },
};
