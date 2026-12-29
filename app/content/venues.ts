/**
 * Venue guides at /venues: the rules people trip over at El Paso's big event
 * venues (bags, cash, re-entry, kids' tickets), where to park and where to
 * buy tickets safely.
 *
 * Every line comes from the venue's or operator's own page, read December 28,
 * 2026 (El Paso Live for the City venues, UTEP Athletics and UTEP for the
 * Sun Bowl and the Don Haskins Center, the Chihuahuas' MiLB pages for the
 * ballpark, the County Coliseum's own site). Same rules as the rest of the
 * site: no prices, no clock times, and where an operator's own pages
 * disagree we say so instead of picking one.
 */

export const VENUES_CHECKED = '2026-12-28';

export interface VenueFact {
  label: string;
  text: string;
}

/** A one-event notice that overrides a venue's usual rules, like the Sun Bowl game. */
export interface GameDayAlert {
  title: string;
  items: string[];
  /** Our full guide to that event. */
  href: string;
  linkLabel: string;
  /** What the venue's usual rules below are, so nobody mixes them up. */
  usualLabel: string;
  /** Last El Paso day (YYYY-MM-DD) the notice shows. The site rebuilds daily just after midnight El Paso time. */
  until: string;
  sources: { label: string; url: string }[];
}

/** True while a game-day notice still applies on the given El Paso day (YYYY-MM-DD). */
export function alertShowing(alert: GameDayAlert | undefined, today: string): alert is GameDayAlert {
  return !!alert && today <= alert.until;
}

/** Checked Dec 28, 2026 against the Sun Bowl Association's 2026 fan guide, stadium policies and parking pages. */
export const SUN_BOWL_2026_ALERT: GameDayAlert = {
  title: 'Going to the Sun Bowl on December 31? Its rules are different',
  items: [
    'Parking passes are sold ahead only, until 5 p.m. on Wednesday, December 30. None are sold on game day.',
    'The Schuster Avenue garage is reserved parking you buy ahead, not free overflow. Free parking is in the SC5 lot, on the inner campus and on side streets where the signs allow it.',
    'If you leave the stadium after kickoff, you can\u2019t come back in.',
    'No outside food or drink. Bottles and formula for infants are allowed.',
  ],
  href: '/news/sun-bowl-2026-game-day-guide',
  linkLabel: 'Our Sun Bowl game-day guide',
  usualLabel: 'The rest of this page is UTEP\u2019s regular-season football rules.',
  until: '2026-12-31',
  sources: [
    { label: 'Sun Bowl Association \u2014 2026 Fan Guide (PDF)', url: 'https://sun-bowl-association-production.s3.amazonaws.com/documents/files/000/000/092/original/FINAL_web_version_Fan_guide_2026.pdf' },
    { label: 'Sun Bowl Association \u2014 Stadium policies', url: 'https://sunbowl.org/plan-your-game-day/stadium-policies' },
    { label: 'Sun Bowl Association \u2014 Parking and tailgating', url: 'https://sunbowl.org/plan-your-game-day/parking-and-tailgating' },
    { label: 'Sun Bowl Association \u2014 Accessibility', url: 'https://sunbowl.org/plan-your-game-day/accessibility' },
  ],
};

export interface Venue {
  /** A notice for one big event whose rules differ from the usual ones. */
  alert?: GameDayAlert;
  slug: string;
  name: string;
  /** Short name for cards and links. */
  short: string;
  kind: string;
  area: string;
  address: string;
  /** What happens there. */
  hosts: string;
  /** Seats, in the operator's words. */
  size?: string;
  /** The rules at the door, in order of how often people get caught by them. */
  rules: VenueFact[];
  parking: string[];
  tickets: string[];
  access: string[];
  /** A linked line under Accessibility, for rules that differ for one event. */
  accessNote?: { text: string; linkLabel: string; url: string; after: string };
  /** The one or two things people most often get wrong. */
  heads: string[];
  /** The venue's own page, for event-by-event rules. */
  officialUrl: string;
  officialLabel: string;
  sources: { label: string; url: string }[];
  /** Listing on /do, when we have one. */
  doHref?: string;
  /** Expedia or Vrbo picks close by (ids from partner-stays.ts). */
  stayIds: string[];
  /** Map pin key to sort nearby places to eat from. */
  eatNear?: string;
  /** Teams that play here, linked to /sports. */
  teams?: string[];
}

const EP_LIVE_RULES: VenueFact[] = [
  { label: 'Bags', text: 'One clear plastic, vinyl or PVC bag no larger than 12 by 6 by 12 inches, plus a small clutch about 4.5 by 6.5 inches. Backpacks, purses and diaper bags are out under this rule, and El Paso Live asks fans to bring no bag at all if they can. Some shows use a different bag rule, so check the event page.' },
  { label: 'Paying', text: 'El Paso Live says its venues are cashless at their points of sale, like the bars and concession stands. Bring a card.' },
  { label: 'Re-entry', text: 'It changes from show to show. Ask El Paso Live before the show if you may need to step out.' },
  { label: 'Kids', text: 'Ages 2 and up need a ticket for most shows. Age limits are set event by event.' },
  { label: 'Water and food', text: 'No outside food or drink, and no bottles, cans or flasks, even sealed or empty.' },
  { label: 'Also not allowed', text: 'Vapes and e-cigarettes, tablets, selfie sticks, and cameras with detachable lenses or a separate flash.' },
];

const EP_LIVE_TICKETS = [
  'Buy from El Paso Live\u2019s box office or Ticketmaster, its official seller. El Paso Live does not recognize scalpers or brokers, and a few events sell on another platform named on the event page.',
  'The main box office is outside the front entrance of the Plaza Theatre, 125 W. Mills Avenue. Will Call pickup needs a valid ID.',
];

const UTEP_TICKETS = [
  'UTEP games: buy from UTEP Athletics at utepminers.com/tickets or the Eisenberg Family Ticket Office in the Brumbelow Building, 201 Glory Road. Athletics tickets are not sold at the UTEP Ticket Center on Mesa.',
  'Concerts and other non-athletic events: Ticketmaster and the UTEP Ticket Center, next to the Don Haskins Center at 2901 N. Mesa.',
];

export const VENUES: Venue[] = [
  {
    slug: 'plaza-theatre',
    name: 'Plaza Theatre Performing Arts Center',
    short: 'Plaza Theatre',
    kind: 'Historic theater',
    area: 'Downtown',
    address: '125 W. Mills Avenue, El Paso, TX 79901',
    hosts: 'Touring concerts, Broadway-style musicals, ballet, comedy, youth opera and cultural shows.',
    size: 'The Kendall Kidd Performance Hall seats about 2,050, and the Philanthropy Theatre seats 200.',
    rules: EP_LIVE_RULES,
    parking: [
      'El Paso Live points to 975 secure underground spaces within walking distance.',
      'For the accessible main entrance, the Plaza Hotel parking (100 E. San Antonio) is closest. For the West Doors, the Mills/Chase parking garage (401 N. Oregon St.) is closest.',
    ],
    tickets: EP_LIVE_TICKETS,
    access: [
      'Wheelchair seats are on the orchestra level and a few in the mezzanine. There are none in the balcony.',
      'The lobby lift cannot take a scooter, so scooter users come in through the West Doors.',
      'Assisted listening devices and loaner wheelchairs are available, and service animals are welcome.',
    ],
    heads: ['No outside water bottle, even a sealed one.', 'No wheelchair seating in the balcony, so check your section before you buy.'],
    officialUrl: 'https://elpasolive.com/venues/plaza-theatre',
    officialLabel: 'El Paso Live: Plaza Theatre',
    sources: [
      { label: 'El Paso Live \u2014 Plaza Theatre', url: 'https://elpasolive.com/venues/plaza-theatre' },
      { label: 'El Paso Live \u2014 Know before you go', url: 'https://elpasolive.com/experience/know-before-you-go' },
      { label: 'El Paso Live \u2014 Accessibility', url: 'https://www.elpasolive.com/experience/accessibility' },
    ],
    doHref: '/do/plaza-theatre',
    stayIds: ['plaza-hotel-pioneer-park', 'hotel-paso-del-norte', 'hotel-indigo-el-paso', 'stanton-house'],
    eatNear: 'do/san-jacinto-plaza',
  },
  {
    slug: 'abraham-chavez-theatre',
    name: 'Abraham Chavez Theatre',
    short: 'Abraham Chavez Theatre',
    kind: 'Concert theater',
    area: 'Downtown',
    address: 'One Civic Center Plaza, El Paso, TX 79901',
    hosts: 'Concerts, comedy tours, Broadway-style musicals, ballet, youth opera and speakers. It sits next to the Convention Center.',
    size: 'About 2,500 seats across the orchestra, grand tier and balcony.',
    rules: EP_LIVE_RULES,
    parking: [
      'The theater shares the Convention Center\u2019s underground garage on Santa Fe Street, about 975 spaces. The theater entrance is on the garage\u2019s first level.',
      'The garage ceiling is 6 feet 5 inches, so tall vans and lifted trucks should park elsewhere.',
    ],
    tickets: [...EP_LIVE_TICKETS, 'On show days the theater has its own box office.'],
    access: [
      'Wheelchair seats are on the left side of the orchestra level only. There are none in the grand tier or balcony.',
      'The accessible way in is the Convention Center garage elevator. An assistive listening system is available on request.',
    ],
    heads: ['Accessible seats are only on the left side of the orchestra.', 'Mind the 6-foot-5 garage clearance.'],
    officialUrl: 'https://elpasolive.com/venues/abraham-chavez-theatre',
    officialLabel: 'El Paso Live: Abraham Chavez Theatre',
    sources: [
      { label: 'El Paso Live \u2014 Abraham Chavez Theatre', url: 'https://elpasolive.com/venues/abraham-chavez-theatre' },
      { label: 'El Paso Live \u2014 El Paso Convention Center', url: 'https://elpasolive.com/venues/el-paso-convention-center' },
      { label: 'El Paso Live \u2014 Know before you go', url: 'https://elpasolive.com/experience/know-before-you-go' },
    ],
    stayIds: ['courtyard-downtown', 'doubletree-downtown', 'hotel-indigo-el-paso'],
    eatNear: 'do/san-jacinto-plaza',
  },
  {
    slug: 'el-paso-convention-center',
    name: 'Judson F. Williams Convention Center',
    short: 'Convention Center',
    kind: 'Convention center',
    area: 'Downtown',
    address: 'One Civic Center Plaza, El Paso, TX 79901',
    hosts: 'Expos, conventions, concerts and touring shows, and seasonal events like the WinterFest ice rink.',
    size: '133,100 square feet of event space in three halls.',
    rules: EP_LIVE_RULES,
    parking: [
      'A two-level underground garage with 975 spaces, 32 of them accessible.',
      'The ceiling is 6 feet 5 inches. Cars parked where they are not allowed can be booted and fined.',
      'For a park-and-ride, El Paso Live lists the Glory Road Parking Garage (100 Glory Rd) with the El Paso Streetcar into downtown.',
    ],
    tickets: EP_LIVE_TICKETS,
    access: ['The garage elevator goes straight up to the main entrance.'],
    heads: ['Mind the 6-foot-5 garage clearance.', 'Bag rules can change by event, so read the event page.'],
    officialUrl: 'https://elpasolive.com/venues/el-paso-convention-center',
    officialLabel: 'El Paso Live: Convention Center',
    sources: [
      { label: 'El Paso Live \u2014 El Paso Convention Center', url: 'https://elpasolive.com/venues/el-paso-convention-center' },
      { label: 'El Paso Live \u2014 Know before you go', url: 'https://elpasolive.com/experience/know-before-you-go' },
    ],
    stayIds: ['courtyard-downtown', 'doubletree-downtown', 'aloft-downtown'],
    eatNear: 'do/san-jacinto-plaza',
  },
  {
    slug: 'southwest-university-park',
    name: 'Southwest University Park',
    short: 'Southwest University Park',
    kind: 'Downtown ballpark',
    area: 'Downtown',
    address: '1 Ballpark Plaza, El Paso, TX 79901',
    hosts: 'El Paso Chihuahuas baseball and El Paso Locomotive FC soccer.',
    size: 'About 7,200 fixed seats, with room for about 9,500 to 10,000 people.',
    rules: [
      { label: 'Bags', text: 'One clear bag up to 12 by 6 by 12 inches or a one-gallon zip bag, plus a small clutch. Mesh, tinted and patterned bags are out, and so are diaper bags. Medical bags are allowed after a check.' },
      { label: 'Paying', text: 'The ballpark is cashless. You can swap cash for a voucher at the advance ticket window behind Section 112.' },
      { label: 'Re-entry', text: 'None. Once you leave, you are out for the day.' },
      { label: 'Kids', text: 'Kids 3 and older need a ticket. Children 15 and under have to be with an adult.' },
      { label: 'Water and food', text: 'One sealed water bottle is allowed. No other outside food or drink.' },
      { label: 'Also not allowed', text: 'Lawn chairs, stadium seats, cans and glass. No smoking or vaping, and no firearms, even with a license.' },
    ],
    parking: [
      'The ballpark lists these lots and garages nearby: the Franklin/Durango lot (where accessible parking is), the Mills Building garage, the Union Pacific Transit Terminal garage and the Destination El Paso garage. Fees vary by lot.',
    ],
    tickets: [
      'Buy at the ballpark box office (Durango Street at Franklin Avenue, with a second window on Santa Fe Street) or on the team\u2019s official site. The Chihuahuas warn that tickets from anyone else may be fake and are not covered.',
    ],
    access: [
      'The accessible entrance with an elevator to every level is at the Clock Tower by the Durango box office, with two more at the Franklin and Santa Fe gates.',
      'Wheelchair and companion seats are on every level. Assistive listening devices and free sensory kits are at Guest Services behind Section 112.',
    ],
    heads: ['No re-entry.', 'No diaper bags, and no cash at the stands.'],
    officialUrl: 'https://www.milb.com/el-paso/ballpark/ballpark-guidelines',
    officialLabel: 'Chihuahuas: ballpark guidelines',
    sources: [
      { label: 'El Paso Chihuahuas \u2014 Ballpark guidelines', url: 'https://www.milb.com/el-paso/ballpark/ballpark-guidelines' },
      { label: 'El Paso Chihuahuas \u2014 Clear bag policy', url: 'https://www.milb.com/el-paso/ballpark/clear-bag-policy' },
      { label: 'El Paso Chihuahuas \u2014 ADA accessibility', url: 'https://milb.com/el-paso/ballpark/ada-accessibility' },
    ],
    doHref: '/do/southwest-university-park',
    stayIds: ['aloft-downtown', 'doubletree-downtown', 'courtyard-downtown'],
    eatNear: 'do/san-jacinto-plaza',
    teams: ['chihuahuas', 'locomotive'],
  },
  {
    slug: 'sun-bowl-stadium',
    name: 'Sun Bowl Stadium',
    alert: SUN_BOWL_2026_ALERT,
    short: 'Sun Bowl Stadium',
    kind: 'College football stadium',
    area: 'UTEP',
    address: '151 Glory Road, El Paso, TX 79902',
    hosts: 'UTEP football, the Sun Bowl game every December, and stadium concerts.',
    size: 'About 46,000 seats (UTEP lists 45,971 in one place and 46,098 in another).',
    rules: [
      { label: 'Bags', text: 'One clear bag up to 12 by 6 by 12 inches or a one-gallon freezer bag, plus a small clutch. Medical bags are allowed after a check. All other bags are turned away.' },
      { label: 'Re-entry', text: 'Allowed with a scanned ticket through the re-entry lane. Leave and come back through the same gate.' },
      { label: 'Water and food', text: 'One sealed plastic water bottle. No other outside food or drink.' },
      { label: 'Also not allowed', text: 'Umbrellas, coolers, lawn chairs, glass, tripods, selfie sticks and drones.' },
      { label: 'Tailgating', text: 'One setup per parking space, within four feet of your vehicle, and never in the parking garages. No glass or kegs.' },
    ],
    parking: [
      'Single-game parking is paid by card at each lot entrance. Paid options include the Sun Bowl Garage and several surface lots around the stadium.',
      'For UTEP games, UTEP lists free lots too, including the Schuster Garage on the south side for overflow and lot SB10 on the north side for accessible parking, with a free shuttle from SB10 to near the north entrance. Lot names change by game, so check UTEP\u2019s game-day guide.',
    ],
    tickets: [...UTEP_TICKETS, 'The Sun Bowl game itself is run by the Sun Bowl Association, which sells through Ticketmaster from sunbowl.org.'],
    access: ['For UTEP regular-season games: free accessible parking is in SB10, with the shuttle. Accessible seating is spread around the bowl.'],
    accessNote: {
      text: 'The Sun Bowl game sets its own accessible parking: free lots SB-10 and SC-2, plus a free shuttle. The',
      linkLabel: 'Sun Bowl\u2019s accessibility page',
      url: 'https://sunbowl.org/plan-your-game-day/accessibility',
      after: 'asks for a state-issued disabled parking tag and a Sun Bowl parking permit, while its 2026 fan guide says a tag or a Sun Bowl disabled parking pass. Check with the Sun Bowl Association before game day.',
    },
    heads: ['Umbrellas are not allowed, even for a rainy game.', 'UTEP tickets are not sold at the Ticket Center on Mesa.'],
    officialUrl: 'https://utepminers.com/facilities/sun-bowl/2',
    officialLabel: 'UTEP Athletics: Sun Bowl Stadium',
    sources: [
      { label: 'UTEP Athletics \u2014 Sun Bowl Stadium', url: 'https://utepminers.com/facilities/sun-bowl/2' },
      { label: 'UTEP Athletics \u2014 2025 football fan guide (PDF)', url: 'https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/utepathletics.com/documents/2025/8/26/2025_UTEP_Football_Fan_Guide.pdf' },
      { label: 'UTEP \u2014 Our venues', url: 'https://www.utep.edu/sfm/plan-your-events/our-venues.html' },
      { label: 'UTEP Ticket Center \u2014 Parking garages', url: 'https://www.utep.edu/utep-ticket-center/parking-garages/index.html' },
    ],
    doHref: '/do/utep-miners',
    stayIds: ['hilton-garden-inn-university', 'casita-kern', 'kern-beach'],
    eatNear: 'do/utep-miners',
    teams: ['utep-football', 'sun-bowl'],
  },
  {
    slug: 'don-haskins-center',
    name: 'GECU Arena at the Don Haskins Center',
    short: 'Don Haskins Center',
    kind: 'Arena',
    area: 'UTEP',
    address: '151 Glory Road, El Paso, TX 79902',
    hosts: 'UTEP men\u2019s and women\u2019s basketball, plus concerts, graduations and dinners.',
    size: 'About 12,000 seats (UTEP lists 11,659 permanent seats and 40 wheelchair spaces).',
    rules: [
      { label: 'Bags', text: 'One clear bag up to 12 by 6 by 12 inches or a one-gallon freezer bag, plus a small clutch. All other bags are turned away.' },
      { label: 'Re-entry', text: 'Allowed with a scanned ticket.' },
      { label: 'Kids', text: 'Children who have turned 2 need their own game ticket.' },
      { label: 'Water and food', text: 'One sealed plastic water bottle or one empty Hydro Flask. No other outside food or drink.' },
      { label: 'Also not allowed', text: 'Strollers and scooters, noisemakers, tobacco and e-cigarettes.' },
    ],
    parking: [
      'Single-game paid parking for basketball is in lots GR2 and SB7, paid by card at the lot entrance. Other lots are for donors and pass holders.',
      'The Glory Road Garage is the closest garage to the arena and the Sun Bowl.',
    ],
    tickets: [...UTEP_TICKETS, 'On game days, the box office is at the arena\u2019s east side.'],
    access: [
      'Accessible parking is in lots SB8 and ME1. The North Gate is the main accessible entrance. UTEP\u2019s accessibility guide says the West and South gates have no accessible path.',
      'Companion seats have to be bought at the same time as the wheelchair seat. Ask for an ASL interpreter at least two weeks ahead.',
    ],
    heads: ['Kids 2 and up need their own ticket.', 'UTEP tickets are not sold at the Ticket Center on Mesa.'],
    officialUrl: 'https://utepminers.com/facilities/?id=3',
    officialLabel: 'UTEP Athletics: GECU Arena at the Don Haskins Center',
    sources: [
      { label: 'UTEP Athletics \u2014 GECU Arena at the Don Haskins Center', url: 'https://utepminers.com/facilities/?id=3' },
      { label: 'UTEP Athletics \u2014 2025-26 basketball fan guide (PDF)', url: 'https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/utepathletics.com/documents/2026/2/5/2025-26_UTEP_Basketball_Fan_Guide.pdf' },
      { label: 'UTEP \u2014 Don Haskins Center accessibility (PDF)', url: 'https://www.utep.edu/sfm/plan-your-events/Don-Haskins-Center-ADA.pdf' },
      { label: 'UTEP \u2014 Our venues', url: 'https://www.utep.edu/sfm/plan-your-events/our-venues.html' },
    ],
    doHref: '/do/utep-miners',
    stayIds: ['hilton-garden-inn-university', 'casita-kern', 'kern-beach'],
    eatNear: 'do/utep-miners',
    teams: ['utep-basketball'],
  },
  {
    slug: 'el-paso-county-coliseum',
    name: 'El Paso County Coliseum',
    short: 'El Paso County Coliseum',
    kind: 'Arena and events grounds',
    area: 'Central',
    address: '4100 E Paisano Dr, El Paso, TX 79905',
    hosts: 'Concerts, rodeo, bull riding, boxing and family shows. The grounds also have an Events Center, a judging arena and an open-air pavilion.',
    size: 'About 6,500 seats, with an 850-space parking lot on the grounds.',
    rules: [
      { label: 'Bags', text: 'For most concerts, one clear plastic, vinyl or PVC tote up to 12 by 6 by 12 inches, or a clutch about 4.5 by 6.5 inches. Diaper bags are fine with a child, and medical bags are allowed. Every bag is searched.' },
      { label: 'Paying', text: 'Unlike the downtown venues, the Coliseum takes cash, plus Visa, Mastercard, American Express and Discover. No checks.' },
      { label: 'Also not allowed', text: 'Backpacks, camera and binocular cases, seat cushions, and printed or tinted plastic bags.' },
    ],
    parking: ['An 850-space lot is on the grounds. Accessible spaces are in front of the main entrance, first come, first served, and there is a drop-off in front of every building.'],
    tickets: [
      'Buy at the box office at the main east entrance, on epcountycoliseum.com or on Ticketmaster. The box office is closed on weekends when there is no event.',
      'Buying an accessible seat? The Coliseum makes no promise about accessible seats bought through Ticketmaster or other sellers, so buy those at the box office.',
    ],
    access: ['Every entrance is accessible, and one companion seat can usually be bought next to an accessible seat. Service animals are welcome.'],
    heads: ['Buy accessible seats at the box office, not online.', 'Diaper bags are allowed here, unlike downtown.'],
    officialUrl: 'https://www.epcountycoliseum.com/coliseum-info',
    officialLabel: 'El Paso County Coliseum: venue info',
    sources: [
      { label: 'El Paso County Coliseum \u2014 Coliseum info', url: 'https://www.epcountycoliseum.com/coliseum-info' },
      { label: 'El Paso County Coliseum \u2014 About', url: 'https://epcountycoliseum.com/about' },
      { label: 'El Paso County Coliseum \u2014 Bag policy', url: 'https://www.epcountycoliseum.com/bag-policy' },
      { label: 'El Paso County Coliseum \u2014 ADA accessibility', url: 'https://www.epcountycoliseum.com/ada-accessibility' },
    ],
    stayIds: [],
  },
];

export const getVenue = (slug: string) => VENUES.find((v) => v.slug === slug);
