import type { Place, PlaceCategory, Zone } from './places';

/**
 * The words around the "what should I eat?" picker on /eat: what people can
 * ask for, the parts of town, the dishes to try and the questions people ask.
 * Every place named here is a listing in places.ts or places-local.ts.
 */

/** "What are you hungry for?" Each craving is a test on a listing. */
export interface Craving {
  key: string;
  label: string;
  test: (p: Place) => boolean;
}

const inCat = (...cats: PlaceCategory[]) => (p: Place) => cats.includes(p.category);

export const CRAVINGS: Craving[] = [
  { key: 'mexican', label: 'Tex-Mex & Mexican', test: inCat('tex-mex') },
  { key: 'tacos', label: 'Tacos', test: inCat('tacos') },
  { key: 'mariscos', label: 'Mariscos', test: inCat('seafood') },
  { key: 'bbq', label: 'BBQ & steak', test: inCat('bbq') },
  { key: 'brunch', label: 'Brunch', test: inCat('breakfast') },
  { key: 'pizza', label: 'Pizza & Italian', test: inCat('pizza') },
  { key: 'asian', label: 'Ramen, Korean & Asian', test: inCat('asian') },
  { key: 'world', label: 'Mediterranean & German', test: inCat('world') },
  { key: 'burgers', label: 'Burgers & sandwiches', test: inCat('burgers') },
  { key: 'sweets', label: 'Pan dulce & sweets', test: inCat('bakery', 'sweets') },
  { key: 'coffee', label: 'Coffee', test: inCat('coffee') },
  { key: 'date', label: 'A nice dinner out', test: (p) => p.category === 'sit-down' || p.price === '$$$' },
  { key: 'bar', label: 'Beer & bar food', test: inCat('bar', 'brewery') },
];

/** The parts of town, in reading order. Socorro and San Elizario sit with the Lower Valley. */
export interface EatArea {
  key: string;
  id: string;
  name: string;
  zones: Zone[];
  heading: string;
  intro: string;
}

export const EAT_AREAS: EatArea[] = [
  {
    key: 'downtown',
    id: 'eat-downtown',
    name: 'Downtown',
    zones: ['Downtown'],
    heading: 'Where to eat downtown',
    intro:
      'The one part of El Paso you can eat through on foot. Around San Jacinto Plaza, Mills Ave and San Antonio Ave you can go from white-tablecloth dinner to a dive bar plate of nachos without moving the car.',
  },
  {
    key: 'central',
    id: 'eat-central',
    name: 'Central',
    zones: ['Central'],
    heading: 'Central El Paso, Segundo Barrio and Five Points',
    intro:
      'A short drive from downtown: panaderías and paletas in Segundo Barrio, the old-line Mexican kitchens near Concordia Cemetery, and newer spots around Five Points and Montana Ave.',
  },
  {
    key: 'west',
    id: 'eat-west',
    name: 'West Side',
    zones: ['West Side'],
    heading: 'The West Side, from UTEP to the Upper Valley',
    intro:
      'Mesa Street runs from Kern Place and UTEP out to the Upper Valley, and it holds the longest list in town: ramen, Greek, Middle Eastern, the late-night taquerías and the city’s favorite brunch rooms.',
  },
  {
    key: 'northeast',
    id: 'eat-northeast',
    name: 'Northeast',
    zones: ['Northeast'],
    heading: 'The Northeast, along Dyer and Hondo Pass',
    intro:
      'Near Fort Bliss, Dyer St and Hondo Pass hide some of the best Korean cooking in El Paso, a German dining room and a busy brunch spot.',
  },
  {
    key: 'east',
    id: 'eat-east',
    name: 'East Side',
    zones: ['East Side'],
    heading: 'The East Side, from the airport to Eastlake',
    intro:
      'The biggest part of the city, from Airway and Cielo Vista out to Zaragoza and Eastlake. Come for mariscos, barbecue, pho, Korean barbecue and two very different German kitchens.',
  },
  {
    key: 'valley',
    id: 'eat-valley',
    name: 'Lower Valley & Mission Trail',
    zones: ['Lower Valley'],
    heading: 'The Lower Valley and the Mission Trail',
    intro:
      'Down Alameda Ave and on through Socorro and San Elizario, the food is mostly morning and midday: barbacoa, gorditas, tamales and burritos on handmade tortillas. Plan a Mission Trail day around it.',
  },
  {
    key: 'drive',
    id: 'eat-drive',
    name: 'Worth the drive',
    zones: ['New Mexico', 'Out of town'],
    heading: 'Worth the drive out of town',
    intro: 'Two tables that are part of the trip: an Italian desert compound just over the New Mexico line, and a steakhouse on a working ranch about 30 miles east.',
  },
];

/** Chains and local groups with rooms all over town. They count in every part of town. */
export const CITYWIDE: Zone = 'Citywide';

/** The dishes to come for, and where we would send you for each. */
export const MUST_TRIES: { dish: string; line: string; places: string[] }[] = [
  {
    dish: 'Red chile enchiladas',
    line: 'The plate to judge an El Paso kitchen by: cheese enchiladas under a deep red chile, with a side of queso.',
    places: ['l-and-j-cafe', 'kikis-restaurant-bar', 'good-luck-cafe'],
  },
  {
    dish: 'Chico’s-style rolled tacos',
    line: 'Rolled, fried beef tacos sitting in a thin tomato broth under a pile of cheese. Nothing else tastes like it.',
    places: ['chicos-tacos'],
  },
  {
    dish: 'Machaca for breakfast',
    line: 'Dried, shredded beef scrambled with eggs, chile and onion, with flour tortillas. Brisket machaca is the local twist.',
    places: ['kikis-restaurant-bar', 'lucys-cafe'],
  },
  {
    dish: 'Burritos on handmade tortillas',
    line: 'Border burritos are about the tortilla, thin and fresh. Chicharrón and barbacoa are the classic fillings.',
    places: ['burro-time-to-go', 'el-burro-percheron', 'valentines-bakery', 'el-segundo'],
  },
  {
    dish: 'Barbacoa and menudo',
    line: 'The weekend-morning ritual. Get there early, because the best pots run out.',
    places: ['barbacoa-el-ganado', 'good-luck-cafe', 'fernies-kitchen'],
  },
  {
    dish: 'Tamales and pan dulce',
    line: 'Tamales by the dozen and a bag of conchas, empanadas and marranitos for later.',
    places: ['gussies-tamales-bakery', 'bowie-bakery', 'la-tapatia', 'el-segundo'],
  },
  {
    dish: 'Mariscos and aguachile',
    line: 'Raw shrimp cured in lime and chile, ceviche tostadas and seafood towers, the way they eat it across the border.',
    places: ['el-botanero-mariscos', 'el-barco-marinero', 'mi-puerto-seafood'],
  },
  {
    dish: 'Texas brisket',
    line: 'This is still Texas. Oak-smoked brisket by the plate or the pound.',
    places: ['desert-oak-barbecue', 'hallelujah-bbq', 'state-line'],
  },
  {
    dish: 'Heirloom masa',
    line: 'Corn nixtamalized in house and pressed into tortillas, the dish that put El Paso on national food lists.',
    places: ['elemi', 'taqueria-elemi'],
  },
  {
    dish: 'Paletas',
    line: 'Fresh fruit ice pops, the cheapest way to beat the heat.',
    places: ['paleteria-don-beto', 'la-reina-de-michoacan'],
  },
];

/** Questions people ask about eating in El Paso. Answers may use [label](url) links. */
export function eatFaqs(count: number): { q: string; a: string }[] {
  return [
    {
      q: 'What food is El Paso known for?',
      a: 'Border Mexican food that is neither interior Mexican nor Dallas Tex-Mex: red chile enchiladas, machaca, flour tortillas, Chico’s rolled tacos in tomato broth, barbacoa and menudo on weekend mornings, and pan dulce from the panaderías. It is also still Texas, so brisket counts. Our [must-tries](/eat#must-try) list says where to go for each.',
    },
    {
      q: 'Where should I eat on my first visit to El Paso?',
      a: 'Have red chile enchiladas at [L&J Cafe](/eat/l-and-j-cafe), rolled tacos at [Chico’s Tacos](/eat/chicos-tacos), a concha at [Bowie Bakery](/eat/bowie-bakery) and one dinner at [Elemi](/eat/elemi) for the heirloom masa. Our [Tex-Mex and taco crawl](/guides/tex-mex-crawl) puts them in order for one big day.',
    },
    {
      q: 'Where is the best place to eat downtown?',
      a: 'For a nice dinner, [Café Central](/eat/cafe-central), [Anson 11](/eat/anson-11) or [Weso Steakhouse](/eat/weso-steakhouse). For something quick, [Taconeta](/eat/taconeta), [Burger Downtown](/eat/burger-downtown) or the [Kress Market](/eat/kress-market) food hall. Pick “Downtown” in the picker above to see them all.',
    },
    {
      q: 'Where can I eat late at night in El Paso?',
      a: '[Taquería El Cometa](/eat/taqueria-el-cometa) on N Mesa and [NYC Famous Deli](/eat/nyc-famous-deli) by UTEP are the late-night standbys, and on the far East Side [Namu Kitchen & Bar](/eat/namu-kitchen-bar) serves Korean food late. Downtown, [The Tap](/eat/the-tap) and [Unbranded Tavern](/eat/unbranded-tavern-kitchen) keep the kitchen going. Choose “Open late” in the picker for every place open until midnight or later some nights. Hours change, so check before you drive.',
    },
    {
      q: 'Where is good breakfast or brunch in El Paso?',
      a: 'Locals do breakfast Mexican-style: machaca at [Lucy’s](/eat/lucys-cafe), chilaquiles at [Good Luck Cafe](/eat/good-luck-cafe) or barbacoa at [Barbacoa El Ganado](/eat/barbacoa-el-ganado). For brunch with mimosas, try [Crave](/eat/crave-kitchen-and-bar), [Grove Brunch Cafe](/eat/grove-brunch-cafe) or [Salt + Honey](/eat/salt-and-honey).',
    },
    {
      q: 'Are there vegetarian and vegan restaurants in El Paso?',
      a: '[Juicery Plus](/eat/juicery-plus) is all plant-based, and many places have a real vegetarian menu, from [Taconeta](/eat/taconeta) and [Café Mayapán](/eat/cafe-mayapan) to the ramen at [Kaedama](/eat/kaedama). Choose “Vegetarian choices” in the picker to see them all.',
    },
    {
      q: 'Which El Paso restaurants are good with kids?',
      a: 'Look for the “Good with kids” mark, which means the place has a kids’ menu or high chairs. [Corralito Steak House](/eat/corralito-steak-house) even has a playground, and [La Reina de Michoacán](/eat/la-reina-de-michoacan) is an easy dessert stop. For the rest of the day, see [El Paso with kids](/guides/el-paso-with-kids).',
    },
    {
      q: 'How do you choose the places on this page?',
      a: `There are ${count} places here, picked and written by us, with no paid rankings and no star ratings. Sponsors are labeled and kept separate from the list. We check each one is open and its address is right, and we do not print hours or prices because they change. The price marks are relative: $ is cheap, $$$ is a splurge.`,
    },
  ];
}
