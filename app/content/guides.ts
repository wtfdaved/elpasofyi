import { THINGS, DO_LABELS } from './things-to-do';
import type { TourPick } from '../components/TourPicks';

/**
 * Guides come in three kinds:
 * - itinerary: a route you could follow start to finish today (the default)
 * - list: a set of places, each linking to its listing, in no particular order
 * - basics: a practical explainer for residents and visitors, written in `body`
 *
 * Same editorial rules as the rest of the site: nothing invented, no printed
 * prices or hours, and every fact in a basics guide traced to a source in `sources`.
 */

export type GuideKind = 'itinerary' | 'list' | 'basics';

export interface GuideStop {
  time: string;
  title: string;
  detail: string;
  /** Optional internal link to the listing page. */
  href?: string;
}

export interface Guide {
  slug: string;
  title: string;
  dek: string;
  length: string;
  /** The trip length as an ISO 8601 duration, for search engines (itinerary guides). `length` stays the visible text. */
  duration?: string;
  bestFor: string;
  season: string;
  intro: string[];
  stops: GuideStop[];
  swaps?: string[];
  tags: string[];
  /** Defaults to 'itinerary'. */
  kind?: GuideKind;
  /** Explainer text, rendered with Prose: "## " headings, "- " lists, **bold**, [label](url). */
  body?: string[];
  /** ISO date the facts were last checked against their sources. */
  checked?: string;
  /** Where the facts came from. Shown at the bottom of the page. */
  sources?: { label: string; url: string }[];
  /** Bookable tours that fit this guide, shown with our Viator partner links. */
  tours?: TourPick[];
}

/** Everything on /do tagged for kids or families, rebuilt from the listings. */
const KID_STOPS: GuideStop[] = THINGS.filter((t) => t.tags.includes('kids') || t.tags.includes('family'))
  .sort((a, b) => Number(b.slug === 'la-nube') - Number(a.slug === 'la-nube'))
  .map((t) => ({
  time: `${DO_LABELS[t.category]} · ${t.area}`,
  title: t.name,
  detail: [t.blurb, ...(t.planning ?? []).slice(0, 1)].join(' '),
  href: `/do/${t.slug}`,
}));

/** Everything on /do that its source lists as free, rebuilt from the listings so the two never disagree. */
const FREE_STOPS: GuideStop[] = THINGS.filter((t) => t.cost?.startsWith('Free')).map((t) => ({
  time: `${DO_LABELS[t.category]} · ${t.area}`,
  title: t.name,
  detail: t.blurb,
  href: `/do/${t.slug}`,
}));

export const GUIDES: Guide[] = [
  {
    slug: 'first-48-hours-in-el-paso',
    title: 'Your first 48 hours in El Paso',
    dek: 'One weekend, no wasted driving: the mountain, the missions, downtown, and the Tex-Mex that started it all.',
    length: '2 days',
    duration: 'P2D',
    bestFor: 'First-time visitors and new arrivals',
    season: 'Best October through April',
    tags: ['first visit', 'weekend', 'overview'],
    intro: [
      'El Paso is long. The city stretches along the base of the Franklin Mountains for about 25 miles, which means the wrong itinerary is mostly windshield time. This one groups by geography: mountain and West Side on day one, downtown and the valley on day two.',
      'Rent a car. There is no version of this weekend that works without one.',
    ],
    stops: [
      { time: 'Sat 7:30 a.m.', title: 'Breakfast on Mesa', detail: 'Machaca or a breakfast burrito before the day gets hot.', href: '/eat/lucys-cafe' },
      { time: 'Sat 8:30 a.m.', title: 'Franklin Mountains State Park', detail: 'Tom Mays Unit off Transmountain. Two hours on the trails while the air is still cool.', href: '/do/franklin-mountains-state-park' },
      { time: 'Sat 12:30 p.m.', title: 'Lunch at L&J Cafe', detail: 'Cheese enchiladas under red chile at the Old Place by the Graveyard. Walk Concordia Cemetery next door afterward.', href: '/eat/l-and-j-cafe' },
      { time: 'Sat 3 p.m.', title: 'El Paso Museum of Art', detail: 'Free, cold, and downtown. Then a coffee and a lap around San Jacinto Plaza.', href: '/do/el-paso-museum-of-art' },
      { time: 'Sat 6 p.m.', title: 'Scenic Drive at dusk', detail: 'Park at Murchison and watch El Paso and Juárez light up as one city.', href: '/do/scenic-drive-overlook' },
      { time: 'Sat 8 p.m.', title: 'Dinner downtown', detail: 'Elemi if you can get in, Café Central if you want white tablecloths.', href: '/eat' },
      { time: 'Sun 9 a.m.', title: 'Pan dulce in Segundo Barrio', detail: 'Tray, tongs, and a walk past the murals on the way back to the car.', href: '/eat/bowie-bakery' },
      { time: 'Sun 11 a.m.', title: 'The Mission Trail', detail: 'Ysleta, Socorro, San Elizario. Three centuries in about three hours, plus the plaza in San Eli.', href: '/do/el-paso-mission-trail' },
      { time: 'Sun 4 p.m.', title: "Cattleman's, or a patio", detail: 'Drive east to the ranch for a steak and a sunset, or stay in town and take the patio at Ardovino’s.', href: '/eat/cattlemans-steakhouse' },
    ],
    swaps: [
      'Baseball season: swap Saturday dinner for a Chihuahuas game downtown and eat in Union Plaza first.',
      'Too hot: flip Saturday — museums in the afternoon, mountain at sunset instead of sunrise.',
      'Extra day: White Sands is 90 minutes away and worth the entire day. [Day trips from El Paso](/guides/day-trips-from-el-paso) has it and four more.',
    ],
  },
  {
    slug: 'tex-mex-crawl',
    title: 'The Tex-Mex and taco crawl',
    dek: 'A one-day tour of the plates this city argues about, in the order that makes sense.',
    length: '1 day',
    duration: 'P1D',
    bestFor: 'Eaters who came here specifically to eat',
    season: 'Year-round',
    tags: ['food', 'tacos', 'tex-mex'],
    intro: [
      'El Paso food is not Mexican food from the interior and it is not the Tex-Mex of Dallas. It is its own border thing: red chile, machaca, flour tortillas the size of a plate, and one genuinely unclassifiable dish in tomato broth.',
      'Pace yourself. Split everything. This is a full day, not a meal.',
    ],
    stops: [
      { time: '8 a.m.', title: 'Pan dulce, Bowie Bakery', detail: 'Start with a concha and coffee. Cheap, fast, and the right way to open.', href: '/eat/bowie-bakery' },
      { time: '11 a.m.', title: 'Tacos and the salsa bar', detail: 'Arrachera at Taco Tote, then a full lap of the salsa bar — that is the real menu.', href: '/eat/taco-tote' },
      { time: '1:30 p.m.', title: 'The main event: L&J Cafe', detail: 'Red chile cheese enchiladas. Order the queso to share. This is the plate the city is built on.', href: '/eat/l-and-j-cafe' },
      { time: '4 p.m.', title: "Chico's Tacos", detail: 'Rolled tacos in tomato broth under shredded cheese. There is nothing like it anywhere else. Judge it on its own terms.', href: '/eat/chicos-tacos' },
      { time: '6 p.m.', title: 'Reset with a beer', detail: 'The Hoppy Monk for the list, or DeadBeach on Durazno Ave if you want to stay central.', href: '/eat/the-hoppy-monk' },
      { time: '8 p.m.', title: 'Finish at Elemi', detail: 'House-nixtamalized heirloom masa. The highest expression of what this border does with corn.', href: '/eat/elemi' },
    ],
    swaps: [
      'Weekend brunch instead: Crave in Kern Place or Ripe on the West Side.',
      'If Elemi is closed, make Café Central the finish and order the cream of green chile soup.',
    ],
  },
  {
    slug: 'mountain-day',
    title: 'A mountain day, sunrise to sunset',
    dek: 'An urban range with 27,000 acres in it. Here is how to spend a full day on it without cooking yourself.',
    length: '1 day',
    duration: 'P1D',
    bestFor: 'Hikers and anyone with a camera',
    season: 'October through April; summer only at dawn',
    tags: ['hiking', 'outdoors', 'views'],
    intro: [
      'The Franklin Mountains run right through the middle of El Paso, which means you can hike a real desert ridgeline and be back for lunch downtown. It also means people underestimate it. This range has no water, no shade, and full sun exposure. Treat it like a mountain.',
    ],
    stops: [
      { time: 'Sunrise', title: 'Tom Mays Unit', detail: 'Enter off Transmountain Road. Start early — the first two hours are the best light and the safest temperature.', href: '/do/franklin-mountains-state-park' },
      { time: 'Mid-morning', title: 'Pick your distance', detail: 'Short loops near the trailhead, or the long push toward North Franklin Peak if you are fit and started early.' },
      { time: 'Noon', title: 'Off the mountain, into the air conditioning', detail: 'A long lunch on the West Side. Get more water than you think you need for the afternoon.', href: '/eat' },
      { time: 'Afternoon', title: 'Transmountain pull-offs', detail: 'Drive Loop 375 and stop at the overlooks. Zero effort, enormous views.', href: '/do/transmountain-road' },
      { time: 'Golden hour', title: 'Scenic Drive or McKelligon Canyon', detail: 'Murchison Park for the city-and-Juárez view, or the canyon if there is a show at the amphitheater.', href: '/do/scenic-drive-overlook' },
      { time: 'Dark', title: 'Look for the Star', detail: 'The Star on the Mountain has been lit above the city since 1940. You can see it from most of the East Side.' },
    ],
    swaps: [
      'Climbers: swap the whole day for Hueco Tanks — but reserve well in advance, access is capped. [Day trips from El Paso](/guides/day-trips-from-el-paso) has how to book.',
      'Fall: drive two hours east to McKittrick Canyon in the Guadalupes for the only real fall color in the region.',
    ],
  },
  {
    slug: 'downtown-on-foot',
    title: 'Downtown on foot, in half a day',
    dek: 'Park once. Plaza, museums, murals, ballpark, and a bar — all inside about a mile.',
    length: 'Half day',
    duration: 'PT4H',
    bestFor: 'Anyone without a car, or with one they want to leave parked',
    season: 'Year-round; mornings in summer',
    tags: ['walking', 'downtown', 'museums'],
    tours: [
      {
        title: 'Self-guided podcast walk: life in El Paso\u2019s barrios',
        length: 'About 2.5 hours',
        detail: 'An app-guided walk with seven stops through Chihuahuita and Segundo Barrio, picking up where the murals stop leaves off.',
        path: '/tours/El-Paso/Podcast-Tour-El-Paso-Rhythm-on-the-River/d50135-5686150P985',
      },
      {
        title: 'Wraiths of the West Texas Wind: El Paso ghost tour',
        length: '1 hour',
        detail: 'A guided evening walk through downtown history and the stories that did not make the textbooks.',
        path: '/tours/El-Paso/Sun-City-Ghosts-Haunted-Cowboys-and-Outlaws-Tour/d50135-374890P1',
      },
    ],
    intro: [
      'Downtown El Paso is the only part of the city built before the car, and it still works that way. A mile of walking covers the plaza, three free museums, a 1930 movie palace, a Triple-A ballpark and a bar district.',
    ],
    stops: [
      { time: '9 a.m.', title: 'Coffee, then San Jacinto Plaza', detail: 'Start at the alligators. Luis Jiménez’s sculpture stands where live ones lived until 1965.', href: '/do/san-jacinto-plaza' },
      { time: '10 a.m.', title: 'El Paso Museum of Art', detail: 'Free admission, strong Mexican colonial holdings, cold air.', href: '/do/el-paso-museum-of-art' },
      { time: '11:30 a.m.', title: 'Museum of History and the Digital Wall', detail: 'Pull apart a century of El Paso photographs with your hands.', href: '/do/el-paso-museum-of-history' },
      { time: '12:30 p.m.', title: 'Lunch at Kress Market', detail: 'The food hall in the restored 1938 Kress building on San Jacinto Plaza has eight local counters, so everyone eats what they want. For a sit-down plate instead, Lamezze is a short walk east on Stanton St.', href: '/eat/kress-market' },
      { time: '2 p.m.', title: 'The Plaza Theatre', detail: 'Even if there is nothing playing, look at the building. In August, the Classic Film Festival takes it over completely.', href: '/do/plaza-theatre' },
      { time: '3 p.m.', title: 'Murals toward Segundo Barrio', detail: 'Walk south. The walls get better the farther you go.', href: '/do/downtown-art-district' },
      { time: 'Evening', title: 'Ballgame or a bar', detail: 'Chihuahuas in season, otherwise The Tap or Craft & Social.', href: '/do/southwest-university-park' },
    ],
  },
  {
    slug: 'new-to-el-paso',
    kind: 'basics',
    title: 'New to El Paso: your first-month checklist',
    dek: 'Car, license, utilities, trash day, voting and a library card, in the order that saves you a second trip to the same office.',
    length: 'Checklist',
    bestFor: 'New residents, including anyone moving here for work',
    season: 'Year-round',
    checked: '2026-12-18',
    tags: ['moving', 'new residents', 'practical'],
    intro: [
      'Most of moving to El Paso is the same paperwork as moving anywhere in Texas. A few things are different here, and the order matters, because the state wants one step done before it will do the next.',
    ],
    stops: [],
    body: [
      '## First, the clock',
      'El Paso runs on Mountain Time, not Central Time like most of Texas. El Paso County, Hudspeth County and part of Culberson County are the only parts of the state on Mountain Time, so a 10 a.m. call with Austin or Dallas is 9 a.m. here.',
      '## Your car comes first',
      'Texas Department of Public Safety asks new residents to have their vehicles registered in Texas before they apply for a Texas driver license. Do it in this order.',
      '- **Inspection.** El Paso County is one of the state\u2019s emissions counties, so your car needs a passing emissions inspection at a DPS-certified station before you can register it. You also need Texas minimum liability insurance.',
      '- **Registration, within 30 days.** The Texas Department of Motor Vehicles gives new residents 30 days from the move to register. You register at the El Paso County Tax Assessor-Collector, with your insurance card and proof of ownership. [TxDMV\u2019s New to Texas page](https://www.txdmv.gov/motorists/new-to-texas) has the full list.',
      '- **Driver license, within 90 days.** DPS lets you drive on a valid out-of-state license for up to 90 days after you move. [DPS\u2019s moving to Texas guide](https://www.dps.texas.gov/section/driver-license/moving-texas) lists what to bring.',
      '## Turn on the utilities',
      '- **Electricity:** El Paso Electric. Start service on its [start and stop service page](https://www.epelectric.com/customer-service/start-stop-service).',
      '- **Water and sewer:** El Paso Water. Its site has a Start, Transfer, Stop option in the residential section at [epwater.org](https://www.epwater.org).',
      '- **Natural gas:** Texas Gas Service, which serves El Paso homes. You need an online account at [texasgasservice.com](https://www.texasgasservice.com) to start, stop or transfer service in its app.',
      '## Trash, recycling and 311',
      '- **Collection day:** the City of El Paso picks up garbage and curbside recycling. Households have a gray bin and a blue bin. Look up your day with the Collection Day tool on the [Environmental Services page](https://www.elpasotexas.gov/environmental-services).',
      '- **Big items:** the city has special collections for bulky household junk, and five Citizen Collection Stations take residents\u2019 trash, household hazardous waste and bulky items. They do not take construction or demolition material, and they are not for businesses or contractors.',
      '- **Problems:** potholes, missed pickups, graffiti and the rest go to 311. Call 3-1-1 or report it online.',
      '## Register to vote',
      'In El Paso County, your application has to reach the Elections Department at least 30 days before an election. You can download it from the [county elections site](https://epcountyvotestx.gov/voter-information/voter-registration), or pick one up at a post office, a DPS office, a high school or any El Paso Public Library branch. If you are already registered in Texas and just moved, you can update your address online through the Texas Secretary of State.',
      '## Get a library card',
      'A general El Paso Public Library card is free for City of El Paso residents. Bring a U.S. government-issued photo ID with your current address, or a Matr\u00edcula Consular, plus proof of address if your ID does not show it. You can [apply online](https://www.elpasolibrary.org/using-the-library/get-a-card/) and pick the card up at a branch a few days later, or get a digital card.',
      '## Then go find your part of town',
      'Once the paperwork is done, start with [the neighborhoods](/neighborhoods), learn [how to get around](/guides/getting-around-el-paso), and work through [the free things to do](/guides/free-things-to-do-in-el-paso). [Your first 48 hours](/guides/first-48-hours-in-el-paso) works just as well for new residents as it does for visitors.',
    ],
    sources: [
      { label: 'Wikipedia \u2014 Time in Texas', url: 'https://en.wikipedia.org/wiki/Time_in_Texas' },
      { label: 'Texas DPS \u2014 Moving to Texas', url: 'https://www.dps.texas.gov/section/driver-license/moving-texas' },
      { label: 'TxDMV \u2014 New to Texas', url: 'https://www.txdmv.gov/motorists/new-to-texas' },
      { label: 'El Paso Electric \u2014 Start/Stop Service', url: 'https://www.epelectric.com/customer-service/start-stop-service' },
      { label: 'El Paso Water', url: 'https://www.epwater.org/business' },
      { label: 'City of El Paso \u2014 Texas Gas Service rate case release, Feb. 2026', url: 'https://www.elpasotexas.gov/assets/Press-Releases/2026.02.05-NEWS-RELEASE_Railroad-Commission-Approves-Texas-Gas-Service-Rate-Increase-City-Reviewing-Next-Steps.pdf' },
      { label: 'Texas Gas Service \u2014 new customer welcome', url: 'https://www.texasgasservice.com/media/TGS/Inserts_Brochures/TGS-new-customer-welcome-Eng-Esp.pdf' },
      { label: 'City of El Paso \u2014 Environmental Services', url: 'https://www.elpasotexas.gov/environmental-services' },
      { label: 'El Paso County Elections \u2014 Voter Registration', url: 'https://epcountyvotestx.gov/voter-information/voter-registration' },
      { label: 'El Paso Public Library \u2014 Get a Card', url: 'https://www.elpasolibrary.org/using-the-library/get-a-card/' },
    ],
  },
  {
    slug: 'getting-around-el-paso',
    kind: 'basics',
    title: 'Getting around El Paso: airport, Brio, streetcar, train and the bridge',
    dek: 'Most of El Paso is built for driving. Here is what works when you are not, from the airport bus to walking across to Ju\u00e1rez.',
    length: 'Explainer',
    bestFor: 'Visitors without a car, new residents, anyone flying in',
    season: 'Year-round',
    checked: '2026-12-18',
    tags: ['transit', 'airport', 'border', 'practical'],
    intro: [
      'El Paso stretches about 25 miles along the Franklin Mountains, and most of our guides assume a car. But downtown, UTEP, the airport and the main corridors are all on transit, and the bridge to Ju\u00e1rez is a walk from downtown.',
      'Fares and schedules change, so we link to the agencies instead of printing them. Check Sun Metro\u2019s own site before you ride.',
    ],
    stops: [],
    body: [
      '## From the airport',
      '- **Sun Metro Route 33** runs daily between El Paso International Airport and the Five Points Transit Center, with stops including Loretto Academy and Bassett Place. It does not run on city holidays.',
      '- **The Montana Brio** rapid-transit line has a station at the airport.',
      '- **Taxis** are licensed by the city and wait outside baggage claim around the clock.',
      '## Brio: the fast buses',
      'Brio is Sun Metro\u2019s rapid-transit network. It runs on four corridors named for the streets they follow: **Mesa**, the first line, opened in 2014; **Dyer**, toward the Northeast, and **Alameda**, toward Mission Valley, both opened in 2018; and **Montana**, toward the East Side by way of the airport, opened in 2022.',
      '## The streetcar',
      'The El Paso Streetcar runs a 4.8-mile route in two loops through uptown and downtown. It connects UTEP, the ballpark, hospitals, government buildings, historic neighborhoods and the international bridge, and you can transfer to Sun Metro buses and Brio. Check [Sun Metro\u2019s streetcar page](https://sunmetro.net/streetcar/streetcar-route) for the current schedule and fares.',
      '## Walking to Ju\u00e1rez',
      '- **Which bridge:** of the three bridges the City of El Paso runs, only Paso del Norte, at the foot of downtown, is open to people on foot, in both directions. Stanton-Lerdo and Ysleta-Zaragoza are for vehicles.',
      '- **Wait times:** our [border wait times page](/border-wait-times) shows CBP\u2019s current waits to come back into the U.S. at every El Paso bridge. The city also links each bridge to live wait times at [pdnuno.com](https://pdnuno.com/border-crossings/paso-del-norte).',
      '- **Coming back:** U.S. Customs and Border Protection accepts a U.S. passport, a passport card, an enhanced driver license or a trusted traveler card such as SENTRI from U.S. citizen adults at land crossings. U.S. citizen children under 16 can show an original or copy of a birth certificate.',
      '- **Before you go:** the State Department\u2019s [Mexico travel advisory](https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html) puts Chihuahua state, which includes Ju\u00e1rez, at Level 3, \u201creconsider travel,\u201d and asks U.S. citizens to follow the same limits on where in Ju\u00e1rez its own employees may go. Read it before you cross.',
      '## By train',
      'Amtrak stops at Union Depot, 700 San Francisco St., on the west edge of downtown. The Sunset Limited, between New Orleans and Los Angeles, and the Texas Eagle each stop three times a week in each direction, so check the schedule on [amtrak.com](https://www.amtrak.com/sunsetlimited) before you plan around it.',
      '## If you are driving',
      'I-10 runs the length of the city. [Transmountain Road](/do/transmountain-road) crosses the Franklin Mountains between the West Side and the Northeast, and it is worth driving once just for the view.',
    ],
    sources: [
      { label: 'El Paso International Airport \u2014 Buses and taxis', url: 'https://www.elpasointernationalairport.com/parking-and-transportation/transportation/buses-and' },
      { label: 'City of El Paso \u2014 Airport Brio station advisory, May 2023', url: 'https://elpasotexas.gov/assets/Press-Releases/2023.05.16-MEDIA-ADVISORY_Sun-Metro-Hosting-Ribbon-Cutting-Ceremony-for-New-AIrport-Brio-Station.pdf' },
      { label: 'Wikipedia \u2014 Sun Metro Brio', url: 'https://en.wikipedia.org/wiki/Sun_Metro_Brio' },
      { label: 'Sun Metro \u2014 Streetcar route', url: 'https://sunmetro.net/streetcar/streetcar-route' },
      { label: 'City of El Paso \u2014 International Bridges', url: 'https://elpasotexas.gov/international-bridges' },
      { label: 'CBP \u2014 Western Hemisphere Travel Initiative FAQs', url: 'https://cbp.gov/travel/us-citizens/western-hemisphere-travel-initiative/faqs' },
      { label: 'U.S. State Department \u2014 Mexico travel advisory, May 29, 2026', url: 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html' },
      { label: 'Amtrak \u2014 Sunset Limited', url: 'https://www.amtrak.com/sunsetlimited' },
      { label: 'Rail Passengers Association \u2014 El Paso station fact sheet', url: 'https://www.railpassengers.org/site/assets/files/1903/elp.pdf' },
    ],
  },
  {
    slug: 'free-things-to-do-in-el-paso',
    kind: 'list',
    title: 'Free things to do in El Paso',
    dek: 'Museums, a national memorial, the missions, murals, overlooks and canyons, all with no admission charge.',
    length: `${FREE_STOPS.length} places`,
    bestFor: 'Anyone on a budget, families, and new residents',
    season: 'Year-round; outdoor spots are best October through April',
    checked: '2026-12-19',
    tags: ['free', 'budget', 'family', 'overview'],
    intro: [
      'A surprising amount of El Paso costs nothing to see. The city-run art and history museums downtown have free general admission, Chamizal National Memorial charges no entry fee, and the best views in town are from a public road.',
      'Special exhibits can carry a fee even where general admission is free, and parking is not always free. Check the place\u2019s own page before you go.',
    ],
    stops: FREE_STOPS,
    sources: [
      { label: 'Centennial Museum \u2014 About', url: 'https://www.utep.edu/centennial-museum/About/about.html' },
      { label: 'El Paso Museum of Archaeology \u2014 Plan your visit', url: 'https://epmarch.org/about/plan-your-visit' },
      { label: 'El Paso Museum of Art \u2014 Visit', url: 'https://epma.art/visit' },
      { label: 'El Paso Museum of History \u2014 Visit', url: 'https://history.elpasotexas.gov/visit' },
      { label: 'NPS \u2014 Chamizal National Memorial fees', url: 'https://www.nps.gov/cham/planyourvisit/fees.htm' },
      { label: 'El Paso Holocaust Museum', url: 'https://elpasoholocaustmuseum.org/' },
      { label: 'Visit El Paso \u2014 National Border Patrol Museum', url: 'https://visitelpaso.com/places/national-border-patrol-museum' },
    ],
  },
  {
    slug: 'crossing-into-juarez',
    kind: 'basics',
    title: 'Crossing into Ju\u00e1rez on foot: what to bring and what to know',
    dek: 'Which bridge to walk, what Mexico asks for on the way in, what U.S. officers ask for on the way back, and what you cannot carry home.',
    length: 'Explainer',
    bestFor: 'Visitors and new residents crossing for the first time',
    season: 'Year-round',
    checked: '2026-12-22',
    tags: ['border', 'juarez', 'practical'],
    intro: [
      'El Paso and Ciudad Ju\u00e1rez grew up as one city split by a river, and plenty of El Pasoans cross for family, dentists and dinner. If it is your first time, the walk itself is simple. The paperwork and the rules on what comes back with you are where people get caught out.',
    ],
    stops: [],
    body: [
      '## Read the travel advisory first',
      'The U.S. State Department\u2019s [Mexico travel advisory](https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html), last issued May 29, 2026, puts Chihuahua state, which includes Ju\u00e1rez, at Level 3: \u201creconsider travel\u201d due to terrorism, crime and kidnapping. U.S. government employees may only go to set parts of Ju\u00e1rez near the border, and the State Department strongly advises other U.S. citizens to follow the same limits. Read it before you go, because it changes.',
      '## Which bridge',
      '- **On foot:** of the three bridges the City of El Paso runs, only **Paso del Norte**, downtown, is open to people walking, in both directions.',
      '- **By car:** Stanton-Lerdo has southbound lanes for cars and one northbound SENTRI lane. Ysleta-Zaragoza, in the Lower Valley, is also for vehicles and has SENTRI and FAST lanes coming back.',
      '- **Wait times:** our [border wait times page](/border-wait-times) shows CBP\u2019s current waits to come back into the U.S. at every El Paso bridge, by car and on foot. The city also links each bridge to live waits at [pdnuno.com](https://pdnuno.com/border-crossings/paso-del-norte). Check before you leave the house, not at the foot of the bridge.',
      '- **E-Fast Pass office:** the city\u2019s E-Fast Pass office is at 791 S. Zaragoza Rd., open Monday to Friday 7:30 a.m. to 5 p.m. It closes on city holidays, so around Christmas and New Year\u2019s Day check the [City\u2019s E-Fast Pass page](https://www.elpasotexas.gov/international-bridges/e-fast-pass/) for this year\u2019s hours before you go.',
      '## Going in',
      '- **What Mexico asks for:** U.S. citizens need evidence of citizenship, such as a passport book or a passport card, to enter Mexico by land.',
      '- **The entry permit:** Mexico asks travelers for an FMM entry permit, but you do not need one if you stay within 12 miles (20 kilometers) of the U.S. border for 6 days or less.',
      '- **Driving deeper:** U.S.-registered cars need a temporary vehicle import permit from Banjercito to go beyond the border zone.',
      '## Coming back',
      '- **Documents:** U.S. Customs and Border Protection accepts a U.S. passport, a passport card, an enhanced driver license or a trusted traveler card such as SENTRI from U.S. citizen adults at land crossings. U.S. citizen children under 16 can show an original or copy of a birth certificate.',
      '- **Ready Lanes:** if you have a card with a chip, such as a passport card, an enhanced driver license or SENTRI, CBP runs dedicated Ready Lanes for pedestrians as well as cars. Everyone 16 and older in your group needs an eligible card to use one.',
      '## What you cannot bring back',
      '- **Declare all food and plants.** CBP\u2019s rule is to declare every agricultural item. Anything prohibited that you do not declare is confiscated, and you can be fined.',
      '- **Fruit is the usual problem.** Stone fruit, apples, mangoes, oranges, guavas, sapote, cherimoya and sweet limes from Mexico need a permit. CBP\u2019s holiday reminders single out the sugarcane, guavas and apples that go into ponche.',
      '- **Meat too.** Many fresh, dried and some canned meats are prohibited, including products that only use them as an ingredient.',
      '## Before you go',
      'Pair the walk with a morning downtown: [Downtown on foot](/guides/downtown-on-foot) ends a few blocks from the bridge, and [Chamizal National Memorial](/do/chamizal-national-memorial) tells the story of how this stretch of border was drawn.',
    ],
    sources: [
      { label: 'U.S. State Department \u2014 Mexico travel advisory, May 29, 2026', url: 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html' },
      { label: 'U.S. State Department \u2014 Mexico country information', url: 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Mexico.html' },
      { label: 'City of El Paso \u2014 International Bridges', url: 'https://elpasotexas.gov/international-bridges' },
      { label: 'City of El Paso \u2014 E-Fast Pass', url: 'https://www.elpasotexas.gov/international-bridges/e-fast-pass/' },
      { label: 'CBP \u2014 Western Hemisphere Travel Initiative FAQs', url: 'https://cbp.gov/travel/us-citizens/western-hemisphere-travel-initiative/faqs' },
      { label: 'CBP \u2014 Ready Lanes', url: 'https://cbp.gov/travel/clearing-cbp/ready-lanes' },
      { label: 'CBP \u2014 Bringing agricultural products into the United States', url: 'https://cbp.gov/travel/clearing-cbp/bringing-agricultural-products-united-states' },
      { label: 'CBP \u2014 Holiday reminder on prohibited agricultural items (Laredo)', url: 'https://www.cbp.gov/newsroom/local-media-release/upcoming-holiday-season-cbp-reminds-public-prohibited-agricultural' },
    ],
  },
  {
    slug: 'parks-and-trails',
    kind: 'basics',
    title: 'El Paso parks and trails: where to walk, hike and ride',
    dek: 'A 27,000-acre state park in the middle of town, the city trailheads that lead into it, the paved trails, and the river trail still being built.',
    length: 'Explainer',
    bestFor: 'Hikers, runners, cyclists and families who want to be outside',
    season: 'October through April; summer only at dawn',
    checked: '2026-12-18',
    tags: ['hiking', 'biking', 'parks', 'outdoors'],
    intro: [
      'Few cities this size have a mountain range inside them. The Franklins split El Paso down the middle, and the trails start in neighborhoods, not an hour\u2019s drive away. Below that, a growing set of paved trails follows the river, the old canals and the medians.',
    ],
    stops: [],
    body: [
      '## Franklin Mountains State Park',
      '[The state park](/do/franklin-mountains-state-park) covers almost 27,000 acres, about 40 square miles, with more than 100 miles of trail for hiking and mountain biking. Headquarters and the campsites are in the Tom Mays Unit off Transmountain Road.',
      '- **Reserve ahead.** Texas Parks and Wildlife says the park often reaches capacity and strongly recommends reservations for day use as well as camping.',
      '- **Treat it like a mountain.** Carry plenty of water and a phone, wear good shoes and hike with a partner. Thunderstorms peak in July and August. Check the park\u2019s alerts before you go.',
      '## City trailheads into the mountains',
      'The City of El Paso runs trailheads that lead straight into the state park\u2019s natural trails:',
      '- **Northeast:** Chuck Heinrich, at Jon Cunningham and Loma del Norte; Lazy Cow, on Officer Andrew Barcena Drive; and Roundhouse, off Martin Luther King Jr. Blvd.',
      '- **West Side:** Thousand Steps, on Stanton north of Vaquero Lane; Thunderbird, north of Singing Hills; and Lost Dog, at Redd and Helen of Troy.',
      '- **Central:** a Palisades trailhead at Robinson and Rim, which the city lists with construction estimated for 2026.',
      '## Paved trails',
      'The city lists 18 paved linear trails. The longest:',
      '- **Rio Grande North Linear Trail:** 2.8 miles, Country Club to Borderland, on the West Side.',
      '- **Three Hills Loop Trail:** 2 miles, in the Westside Community at 7400 High Ridge.',
      '- **Scenic Drive Linear Trail:** 1.8 miles along the mountain, Rim to Wheeling. The drive closes to cars on Sunday mornings for Scenic Sundays.',
      '- **Pueblo Viejo Linear Trail:** 1.5 miles, in Mission Valley.',
      '- **Edgemere Median Linear Trail:** 1.4 miles, Airway to Hawkins, on the East Side.',
      'On paved trails, bikes and skaters yield to walkers and runners, and dogs stay on a leash. Report trash, broken sprinklers or empty pet-waste bins to 311.',
      '## The Paso del Norte Trail',
      'A 70-mile trail is being built across El Paso County, from Tornillo to the New Mexico line. As of April 2026, about 21 miles were done, including the 11-mile Rio Grande River Park Trail from the state line to Country Club Road and the 8.3-mile Playa Drain Trail from [Ascarate Park](/do/ascarate-park) to Capistrano Park.',
      '## Flat, shady and easy',
      '- [Chamizal National Memorial](/do/chamizal-national-memorial): 55 acres with wide, hard-packed gravel trails, water, restrooms and shaded benches. The stretch between the Cultural Center and the bridge has no lights, so go before dark.',
      '- [Rio Bosque Wetlands Park](/do/rio-bosque-wetlands-park) and [Keystone Heritage Park](/do/keystone-heritage-park) for birding.',
      '- [McKelligon Canyon](/do/mckelligon-canyon) for picnic areas and trailheads inside the Franklins.',
      '## Farther out',
      'Hueco Tanks, White Sands and the mountain trails around Cloudcroft are each a day trip from town. See [day trips from El Paso](/guides/day-trips-from-el-paso) for what to book and when to go.',
      '## What is changing',
      'Meta, which is building a data center in El Paso, says it gave the city a $4 million grant for park irrigation upgrades, solar lights for parks and trails, and safer routes to school, and that the irrigation work should save about 17 million gallons of water a year.',
    ],
    sources: [
      { label: 'Texas Parks and Wildlife \u2014 Franklin Mountains State Park', url: 'https://tpwd.texas.gov/state-parks/franklin-mountains' },
      { label: 'City of El Paso \u2014 Trails and trailheads', url: 'https://www.elpasotexas.gov/parks/parks-planning/trails-and-trailheads/' },
      { label: 'Paso del Norte Health Foundation \u2014 Find Your Path on the Paso del Norte Trail, April 2026', url: 'https://pdnhf.org/news-and-media/news/find-your-path-on-the-paso-del-norte-trail' },
      { label: 'NPS \u2014 Chamizal National Memorial trails', url: 'https://www.nps.gov/cham/planyourvisit/trails.htm' },
      { label: 'Meta \u2014 Investing in El Paso', url: 'https://www.meta.com/actions/building-el-paso-texas/' },
    ],
  },
  {
    slug: 'day-trips-from-el-paso',
    kind: 'basics',
    title: 'Day trips from El Paso: White Sands, Carlsbad Caverns, Hueco Tanks, Mesilla and Cloudcroft',
    dek: 'Five day trips from El Paso, from the closest to the farthest: how to get there, what to book ahead, what it costs to get in, and when to go.',
    length: 'Explainer',
    bestFor: 'Visitors with a car and a free day, and residents with guests in town',
    season: 'Year-round; check each park\u2019s closures before you leave',
    checked: '2026-12-24',
    tags: ['day trip', 'outdoors', 'new mexico', 'planning'],
    intro: [
      'El Paso sits where Texas, New Mexico and Mexico meet, so some of the best days out start with an hour or two in the car. These five are the ones we send friends on.',
      'Every fee, hour and reservation rule below comes from the park\u2019s or town\u2019s own page, checked on the date at the bottom. They change, so look at the links before you go. You will want a car for all five.',
    ],
    stops: [],
    body: [
      '## Hueco Tanks State Park & Historic Site',
      '**Getting there:** Texas Parks and Wildlife\u2019s directions are 32 miles northeast of El Paso on U.S. 62/180, then north on Ranch Road 2775. GPS can send you the wrong way, so once you are on Hueco Tanks Road, stay on it to the entrance. [Our listing](/do/hueco-tanks) has more on what you will see.',
      '- **Reserve first.** The park often reaches capacity, and Texas Parks and Wildlife highly recommends reservations for day use. Reserve online or call (512) 389-8911.',
      '- **The self-guided area is capped.** North Mountain is open to 70 people a day on self-guided permits, which you can reserve up to three months ahead.',
      '- **Tours:** rangers and volunteers lead pictograph, hiking, birding and climbing tours. Book at least a week ahead by calling the park at (915) 857-1135.',
      '- **What it costs:** entry is $7 a day for adults, and free for children 12 and under. Ranger tours are $5 for ages 13 and up and $2 for ages 2 to 12, on top of entry.',
      '- **Hours:** 8 a.m. to 6 p.m. from October to April. From May to September, 7 a.m. to 7 p.m. Friday to Sunday and 8 a.m. to 6 p.m. Monday to Thursday. The office closes half an hour before the park.',
      '- **Before you walk in:** everyone watches an orientation video before visiting the self-guided area, once a year for returning visitors. Drones and campfires are not allowed.',
      '- **When to go:** winter and holiday weekends are the busy season, so reserve early for those.',
      '## White Sands National Park',
      '**Getting there:** the National Park Service puts it about 1.5 hours from El Paso. Take I-10 west toward Las Cruces, then I-25 north and U.S. 70 east toward Alamogordo. Or take U.S. 54 to Alamogordo and U.S. 70 west; the visitor center is about 15 miles west of Alamogordo. Do not type just \u201cwhite sands\u201d into your GPS: it can send you to White Sands Missile Range, about 25 miles away. [Our listing](/do/white-sands-national-park) has more.',
      '- **What it costs:** $25 per private vehicle, or $15 per person on foot or by bike. An annual pass for this park is $45, sold only at the entrance station.',
      '- **Hours:** the park is open every day of the year except Thanksgiving and Christmas Day. Hours change with the season, so check the park\u2019s hours page for the day you go.',
      '- **Missile tests:** the park sits next to White Sands Missile Range and closes for periods during missile tests. Check the park closure page the morning you go.',
      '- **Sledding:** bring your own sled, or buy one from White Sands Trading Company, the park\u2019s concessioner.',
      '- **Bring:** everything you need for the day, and take out everything you bring in.',
      '- **When to go:** the park gets about 330 sunny days a year. Daytime temperatures average 97\u00b0F in summer and 60\u00b0F in winter, and most of the rain falls from early July to mid-October.',
      '## Carlsbad Caverns National Park',
      '**Getting there:** the park is 145 miles northeast of El Paso; the Park Service lists the drive at 151 miles. Follow U.S. 62/180 and turn north at White\u2019s City onto the park road. It is the longest drive here, so leave early.',
      '- **Book a timed entry.** You need a timed entry reservation to go into Carlsbad Cavern. It costs $1 at [recreation.gov](https://www.recreation.gov/ticket/facility/234637) or by phone at 877-444-6777, and it only picks your entry time.',
      '- **Then pay entry at the visitor center:** $15 per person 16 and older; under 16 is free. National park passes are accepted.',
      '- **Closed days:** the cavern closes on Thanksgiving, Christmas and New Year\u2019s Day.',
      '- **Going down:** take the elevator, or hike in through the Natural Entrance. The Big Room and Natural Entrance trails are self-guided.',
      '- **Bring:** closed-toe shoes with good grip, not sandals. Food and drinks other than plain water are not allowed in the cavern, and pets are not allowed in it either; there is a kennel at the visitor center.',
      '- **When to go:** the Bat Flight Program runs every evening from late May through October. Phones, cameras and other electronics are not allowed at the bat flight.',
      '## Old Mesilla',
      '**Getting there:** take I-10 west toward Las Cruces. Mesilla is just south of Las Cruces on NM 28, and the National Park Service puts the plaza about four miles from it. [Our listing](/do/mesilla-las-cruces) pairs it with Las Cruces.',
      '- **What it is:** the Mesilla Plaza is a National Historic Landmark. Mesilla was founded in 1848, and the 1854 Gadsden Purchase made it part of the United States. The Butterfield Overland Mail ran from the plaza, and Billy the Kid was held in the adobe jail on its southeast corner.',
      '- **What to do:** walk the plaza and the adobe buildings around it, now galleries, restaurants, museums and shops. The Basilica of San Albino, built in 1906, faces the plaza and is one of two basilicas in New Mexico.',
      '- **Start here:** the Town of Mesilla\u2019s visitors center is at 2231 Avenida de Mesilla, open daily 8 a.m. to 5 p.m.',
      '- **When to go:** any time of year. The plaza hosts events year-round, so check the town\u2019s calendar before you pick a day.',
      '## Cloudcroft',
      '**Getting there:** take U.S. 54 to Alamogordo, then U.S. 82 east up into the Sacramento Mountains. Visit El Paso calls it the closest mountain retreat from El Paso, and it sits at nearly 9,000 feet, so it is cooler than the desert below. It pairs with White Sands, since both are reached through Alamogordo.',
      '- **What to do:** hike in the Lincoln National Forest, walk the Cloud-Climbing Trestle Trail past the old railroad trestle, drive the Sunspot Scenic Byway, and browse the shops on Burro Avenue.',
      '- **The trestle:** the Forest Service\u2019s Trestle Recreation Area, at the west end of the village, charges $5 per vehicle per day, or takes a day-use pass such as the New Mexico Enchantment Pass or an Interagency Pass. It is day use only, with restrooms and picnic tables but no drinking water. The recreation site closes for winter, but the trails stay open.',
      '- **When to go:** summer is the time to escape the heat. In winter, snow brings skiers and snowboarders to the slopes nearby, so pack for cold and check the road conditions before you drive up.',
      '## One more',
      'For the highest point in Texas and the only real fall color in the region, see [Guadalupe Mountains National Park](/do/guadalupe-mountains). Planning the rest of the trip? Start with [your first 48 hours](/guides/first-48-hours-in-el-paso).',
    ],
    sources: [
      { label: 'Texas Parks and Wildlife \u2014 Hueco Tanks State Park & Historic Site', url: 'https://tpwd.texas.gov/state-parks/hueco-tanks' },
      { label: 'Texas Parks and Wildlife \u2014 Hueco Tanks directions and map', url: 'https://tpwd.texas.gov/state-parks/hueco-tanks/map' },
      { label: 'NPS \u2014 White Sands directions', url: 'https://www.nps.gov/whsa/planyourvisit/directions.htm' },
      { label: 'NPS \u2014 White Sands fees and passes', url: 'https://www.nps.gov/whsa/planyourvisit/fees.htm' },
      { label: 'NPS \u2014 White Sands operating hours', url: 'https://www.nps.gov/whsa/planyourvisit/hours.htm' },
      { label: 'NPS \u2014 White Sands basic information', url: 'https://www.nps.gov/whsa/planyourvisit/basicinfo.htm' },
      { label: 'NPS \u2014 White Sands frequently asked questions', url: 'https://www.nps.gov/whsa/firstvisit.htm' },
      { label: 'NPS \u2014 Carlsbad Caverns directions', url: 'https://www.nps.gov/cave/planyourvisit/directions.htm' },
      { label: 'NPS \u2014 Carlsbad Caverns fees and passes', url: 'https://www.nps.gov/cave/planyourvisit/fees.htm' },
      { label: 'NPS \u2014 Carlsbad Caverns first-time visitors', url: 'https://www.nps.gov/cave/planyourvisit/first-time-visitors.htm' },
      { label: 'NPS \u2014 Mesilla Plaza and Mesilla Historic District', url: 'https://www.nps.gov/articles/000/new-mexico-mesilla-plaza-and-mesilla-historic-district.htm' },
      { label: 'New Mexico True \u2014 Mesilla', url: 'https://www.newmexico.org/places-to-visit/regions/southwest/mesilla/' },
      { label: 'Town of Mesilla \u2014 Visitors Center', url: 'https://mesillanm.gov/?p=273' },
      { label: 'New Mexico True \u2014 Cloudcroft', url: 'https://www.newmexico.org/places-to-visit/regions/southeast/cloudcroft/' },
      { label: 'Visit El Paso \u2014 Cloudcroft, New Mexico', url: 'https://visitelpaso.com/places/cloudcroft-new-mexico' },
      { label: 'U.S. Forest Service \u2014 Trestle Recreation Area', url: 'https://fs.usda.gov/r03/lincoln/recreation/trestle-recreation-area' },
    ],
  },
  {
    slug: 'el-paso-with-kids',
    kind: 'list',
    title: 'El Paso with kids',
    dek: 'A children\u2019s museum in a cloud, a zoo, a ballpark, a plaza with alligators, and a day trip to white sand dunes.',
    length: `${KID_STOPS.length} places`,
    bestFor: 'Parents, grandparents and anyone with a school holiday to fill',
    season: 'Year-round; mornings in summer',
    tags: ['kids', 'family', 'overview'],
    tours: [
      {
        title: 'El Paso Crystal Mine Museum pass',
        length: '1 to 2 hours',
        detail: 'Minerals, fossils and giant geodes, with hands-on exhibits for all ages. Book ahead and skip the line.',
        path: '/tours/El-Paso/Museum-Pass/d50135-5566903P1',
      },
      {
        title: 'Gem panning at the Crystal Gallery',
        length: '20 minutes',
        detail: 'Kids pan a bag of rough through a water sluice and match each find to an identification chart.',
        path: '/tours/El-Paso/Gem-Panning-Adventure-at-the-Crystal-Mine-Museum/d50135-5566903P2',
      },
    ],
    intro: [
      'El Paso is an easy city to do with kids if you plan around the sun: indoors or shade in the middle of a summer day, outdoors in the morning and evening. Everything below is on our things-to-do list, with the planning tip that matters most.',
      'Several of these charge admission. We do not print prices, so check each place\u2019s own page before you go, and see [free things to do](/guides/free-things-to-do-in-el-paso) for the rest.',
    ],
    stops: KID_STOPS,
  },
  {
    slug: 'weather-and-when-to-visit',
    kind: 'basics',
    title: 'El Paso weather by month, and the best time to visit',
    dek: 'Mild, dry winters, hot early summers, a monsoon that brings most of the year\u2019s rain, and a windy spring. Here is what each month is usually like.',
    length: 'Explainer',
    bestFor: 'Visitors picking dates, and new residents getting ready for their first summer',
    season: 'Year-round',
    checked: '2026-12-18',
    tags: ['weather', 'planning', 'seasons'],
    intro: [
      'El Paso is high desert. It gets under 9 inches of rain in a normal year. The figures below are the National Weather Service\u2019s 1991 to 2020 normals for the city.',
    ],
    stops: [],
    body: [
      '## Month by month',
      '- **January:** highs around 59\u00b0F, lows around 35\u00b0F.',
      '- **February:** highs around 64\u00b0F, lows around 39\u00b0F.',
      '- **March:** highs around 72\u00b0F, lows around 46\u00b0F.',
      '- **April:** highs around 80\u00b0F, lows around 53\u00b0F.',
      '- **May:** highs around 89\u00b0F, lows around 62\u00b0F.',
      '- **June:** highs around 97\u00b0F, lows around 71\u00b0F. Usually the hottest month.',
      '- **July:** highs around 96\u00b0F, lows around 73\u00b0F.',
      '- **August:** highs around 94\u00b0F, lows around 72\u00b0F. Usually the wettest month.',
      '- **September:** highs around 88\u00b0F, lows around 65\u00b0F.',
      '- **October:** highs around 79\u00b0F, lows around 54\u00b0F.',
      '- **November:** highs around 67\u00b0F, lows around 42\u00b0F.',
      '- **December:** highs around 58\u00b0F, lows around 34\u00b0F.',
      '## Monsoon season',
      'The National Weather Service in El Paso counts monsoon season from June 15 to September 30. July, August and September are the three wettest months, each averaging around an inch and a half of rain. Thunderstorms peak in July and August, so start mountain hikes early.',
      '## Spring wind and dust',
      'Spring brings strong winds and blowing dust. The El Paso Fire Department\u2019s advice: tie down or bring in patio furniture, trash cans and decorations, slow down and leave extra room when dust cuts visibility on the road, and stay away from downed power lines and call 911.',
      '## Snow',
      'El Paso averages under 3 inches of snow a year, all of it between November and February.',
      '## So when should you come?',
      'October through April is the easy answer for being outside, and most of our itineraries are built for it. [A mountain day](/guides/mountain-day) and [the parks and trails guide](/guides/parks-and-trails) both assume cool mornings. In June, July and August, do the outdoors at dawn and spend the afternoon indoors: the [free museums downtown](/guides/free-things-to-do-in-el-paso) are air-conditioned.',
    ],
    sources: [
      { label: 'National Weather Service El Paso \u2014 Area climate normals', url: 'https://www.weather.gov/epz/epz_area_climate' },
      { label: 'National Weather Service El Paso \u2014 Monsoon season records', url: 'https://www.weather.gov/epz/monsoonrecords' },
      { label: 'Texas Parks and Wildlife \u2014 Franklin Mountains State Park', url: 'https://tpwd.texas.gov/state-parks/franklin-mountains' },
      { label: 'El Paso Fire Department \u2014 Spring high wind safety tips', url: 'https://www.elpasotexas.gov/assets/Documents/CoEP/Fire/Prevention/Tips/Safety-Tips-Spring-High-Wind-Dangers.pdf' },
    ],
  },
  {
    slug: 'jobs-and-training',
    kind: 'basics',
    title: 'Finding a job or job training in El Paso',
    dek: 'Where local jobs are posted, the regional workforce board that handles training funds, and programs that can lead to work, including Meta\u2019s trades academy.',
    length: 'Explainer',
    bestFor: 'Job seekers, new residents and anyone changing careers',
    season: 'Year-round',
    checked: '2026-12-18',
    tags: ['jobs', 'training', 'practical'],
    intro: [
      'Here is where to look for work in El Paso, who can help pay for training, and which programs lead straight to jobs.',
    ],
    stops: [],
    body: [
      '## Start with the workforce board',
      '**Workforce Solutions Borderplex** is the nonprofit workforce board for El Paso, Hudspeth, Culberson, Jeff Davis, Presidio and Brewster counties. It connects job seekers with employers and manages state and federal job-training funds. Through its partnership with UTEP\u2019s Professional and Public Programs, eligible people may get funding for training such as pharmacy technician, medical billing and coding, and CompTIA IT certifications. A WIOA counselor decides who qualifies, so contact the board before you enroll in anything.',
      '## Where jobs are posted',
      '- **WorkInTexas.com:** the Texas Workforce Commission\u2019s job board, where you can build a resume, set job alerts and apply, including for State of Texas jobs.',
      '- **City of El Paso:** openings are on the city\u2019s [careers page](https://elpasotexas.gov/careers/opportunities/available-positions/), which sends you to its NEOGOV application site. Use an email only you use, since each address can hold one account.',
      '- **El Paso County:** openings are at [epcounty.com/jobs](https://www.epcounty.com/jobs). If you do not have internet access, the county\u2019s HR offices at 500 E. Overland Ave. and 3850 Justice Road can help.',
      '## Trades training',
      '- **America\u2019s Workforce Academy:** Meta says it is working with Workforce Solutions Borderplex on this free skilled-trades training program, and that participants are guaranteed a job at a Meta job site, including the El Paso data center. Meta says construction there will need more than 4,000 skilled trade workers at its peak.',
      '- **El Paso Community College:** its Corporate and Workforce Training division offers short-term training in auto collision and repair, automotive technology, construction technology, electrical technology and welding.',
      '## New to town?',
      'Get the paperwork done first with [New to El Paso](/guides/new-to-el-paso), and learn [how to get around](/guides/getting-around-el-paso) if you will be commuting by bus.',
    ],
    sources: [
      { label: 'El Paso Times, via Yahoo \u2014 Workforce Solutions Borderplex, Oct. 2025', url: 'https://www.yahoo.com/news/articles/workforce-solutions-borderplex-evolves-serve-235850174.html' },
      { label: 'UTEP Professional and Public Programs \u2014 Fall 2026 WIOA guide', url: 'https://www.utep.edu/extendeduniversity/professional-and-public-programs/_Files/docs/program-brochures/fall-2026-wioa-guide.pdf' },
      { label: 'Texas Workforce Commission \u2014 WorkInTexas registration guide', url: 'https://twc.texas.gov/files/jobseekers/workintexas-registration-job-seekers-twc.pdf' },
      { label: 'City of El Paso \u2014 Available positions', url: 'https://elpasotexas.gov/careers/opportunities/available-positions/' },
      { label: 'El Paso County \u2014 Human Resources, jobs', url: 'https://epcounty.com/hr/careers/jobs.htm' },
      { label: 'Meta \u2014 Investing in El Paso', url: 'https://www.meta.com/actions/building-el-paso-texas/' },
      { label: 'El Paso Community College \u2014 Corporate and Workforce Training', url: 'https://www.epcc.edu/Academics/ContinuingEducation/CorporateAndWorkforceTraining' },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
