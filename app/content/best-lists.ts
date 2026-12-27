import { PLACES, ZONE_ORDER, type Place, type Zone } from './places';
import { THINGS, type Thing } from './things-to-do';
import { EAT_AREAS } from './eat-guide';

/**
 * The "Best of El Paso" lists at /best/<slug>. Each list is a filter over the
 * listings already on /eat and /do, so it never names a place the site has not
 * checked, and it grows on its own when a listing is added. The words here only
 * say how the list was put together. Facts about a place stay on its own page.
 */

export type ListGroup = 'food' | 'area' | 'do';

interface BaseList {
  slug: string;
  group: ListGroup;
  /** The page's H1 and the hub card's title. */
  title: string;
  /** Search result title. Keep under 60 characters with the site name. */
  seoTitle: string;
  /** One or two sentences: what is on the list and how it was picked. */
  intro: string;
  /** Short line for the hub card. */
  card: string;
  /** Other lists worth a click from this one. */
  related: string[];
  /** A guide or page that goes deeper. */
  more?: { label: string; href: string };
}

export interface FoodList extends BaseList {
  group: 'food' | 'area';
  test: (p: Place) => boolean;
}

export interface DoList extends BaseList {
  group: 'do';
  test: (t: Thing) => boolean;
}

export type BestList = FoodList | DoList;

const cat = (...c: Place['category'][]) => (p: Place) => c.includes(p.category);
const open = (t: Thing) => t.cost !== 'Closed' && !t.tags.includes('closed');

export const FOOD_LISTS: FoodList[] = [
  {
    slug: 'mexican-food',
    group: 'food',
    title: 'The best Mexican food in El Paso',
    seoTitle: 'Best Mexican Food in El Paso, Texas',
    intro:
      'Red chile enchiladas, chile con queso, machaca and the rest of the border Mexican food El Paso is known for. These are the Tex-Mex and Mexican restaurants on our list, the ones that define the city first.',
    card: 'Red chile enchiladas, machaca and border classics',
    related: ['tacos', 'breakfast-and-brunch', 'cheap-eats'],
    more: { label: 'The Tex-Mex and taco crawl', href: '/guides/tex-mex-crawl' },
    test: cat('tex-mex'),
  },
  {
    slug: 'tacos',
    group: 'food',
    title: 'The best tacos in El Paso',
    seoTitle: 'Best Tacos in El Paso, Texas',
    intro: 'Rolled tacos in tomato broth, al pastor off the trompo and heirloom-masa tortillas. Every taquería on our list, the city-defining ones first.',
    card: 'Taquerías, rolled tacos and al pastor',
    related: ['mexican-food', 'late-night', 'cheap-eats'],
    more: { label: 'The Tex-Mex and taco crawl', href: '/guides/tex-mex-crawl' },
    test: cat('tacos'),
  },
  {
    slug: 'breakfast-and-brunch',
    group: 'food',
    title: 'The best breakfast and brunch in El Paso',
    seoTitle: 'Best Breakfast and Brunch in El Paso',
    intro:
      'The breakfast and brunch spots on our list. Plenty of the Tex-Mex places open early too, for machaca and huevos rancheros, so look at the Mexican food list as well.',
    card: 'Brunch spots, plus where to get machaca',
    related: ['coffee', 'bakeries', 'mexican-food'],
    test: cat('breakfast'),
  },
  {
    slug: 'bbq-and-steak',
    group: 'food',
    title: 'The best barbecue and steak in El Paso',
    seoTitle: 'Best BBQ and Steakhouses in El Paso',
    intro: 'This is still Texas. The brisket joints and steakhouses on our list, from counter-service smokehouses to a night-out steak.',
    card: 'Brisket by the pound and steak nights',
    related: ['date-night', 'burgers-and-sandwiches', 'patios'],
    test: cat('bbq'),
  },
  {
    slug: 'pizza',
    group: 'food',
    title: 'The best pizza and Italian in El Paso',
    seoTitle: 'Best Pizza and Italian Food in El Paso',
    intro: 'The pizzerias and Italian kitchens on our list, from wood-fired pies to red-sauce dinners.',
    card: 'Wood-fired pies and red-sauce dinners',
    related: ['kid-friendly', 'date-night', 'breweries'],
    test: cat('pizza'),
  },
  {
    slug: 'asian-food',
    group: 'food',
    title: 'The best Asian food in El Paso',
    seoTitle: 'Best Asian Food in El Paso: Ramen, Korean, More',
    intro: 'Ramen, pho, Korean barbecue, sushi and more. Every Asian restaurant on our list.',
    card: 'Ramen, pho, Korean barbecue and sushi',
    related: ['vegetarian-friendly', 'date-night', 'late-night'],
    test: cat('asian'),
  },
  {
    slug: 'burgers-and-sandwiches',
    group: 'food',
    title: 'The best burgers and sandwiches in El Paso',
    seoTitle: 'Best Burgers and Sandwiches in El Paso',
    intro: 'The burger counters and sandwich shops on our list.',
    card: 'Burger counters and sandwich shops',
    related: ['bbq-and-steak', 'cheap-eats', 'bars'],
    test: cat('burgers'),
  },
  {
    slug: 'world-food',
    group: 'food',
    title: 'Mediterranean and world food in El Paso',
    seoTitle: 'Mediterranean and World Food in El Paso',
    intro: 'Mediterranean, German and the other kitchens from farther away on our list.',
    card: 'Mediterranean, German and more',
    related: ['vegetarian-friendly', 'asian-food', 'date-night'],
    test: cat('world'),
  },
  {
    slug: 'coffee',
    group: 'food',
    title: 'The best coffee shops in El Paso',
    seoTitle: 'Best Coffee Shops in El Paso, Texas',
    intro: 'The roasters and coffee shops on our list, for a morning cup or an afternoon of work.',
    card: 'Roasters and places to sit with a laptop',
    related: ['bakeries', 'breakfast-and-brunch', 'sweets'],
    test: cat('coffee'),
  },
  {
    slug: 'bakeries',
    group: 'food',
    title: 'The best bakeries and panaderías in El Paso',
    seoTitle: 'Best Bakeries and Panaderías in El Paso',
    intro: 'Conchas, empanadas, marranitos and tamales by the dozen. The panaderías and bakeries on our list.',
    card: 'Pan dulce, empanadas and tamales',
    related: ['sweets', 'coffee', 'breakfast-and-brunch'],
    test: cat('bakery'),
  },
  {
    slug: 'sweets',
    group: 'food',
    title: 'Paletas, ice cream and sweets in El Paso',
    seoTitle: 'Best Paletas, Ice Cream and Desserts in El Paso',
    intro: 'Fresh fruit paletas and the other sweet stops on our list, the cheapest way to beat the heat.',
    card: 'Paletas, ice cream and dessert stops',
    related: ['bakeries', 'coffee', 'kid-friendly'],
    test: cat('sweets'),
  },
  {
    slug: 'bars',
    group: 'food',
    title: 'The best bars in El Paso',
    seoTitle: 'Best Bars in El Paso, Texas',
    intro: 'Dive bars, cocktail rooms and rooftops. Every bar on our list.',
    card: 'Dives, cocktail rooms and rooftops',
    related: ['breweries', 'late-night', 'patios'],
    test: cat('bar'),
  },
  {
    slug: 'breweries',
    group: 'food',
    title: 'The best breweries in El Paso',
    seoTitle: 'Best Breweries in El Paso, Texas',
    intro: 'The local breweries and taprooms on our list.',
    card: 'Local taprooms',
    related: ['bars', 'patios', 'pizza'],
    test: cat('brewery'),
  },
  {
    slug: 'date-night',
    group: 'food',
    title: 'Date night restaurants in El Paso',
    seoTitle: 'Best Date Night Restaurants in El Paso',
    intro: 'For a nice dinner out: the sit-down restaurants and splurges on our list.',
    card: 'Sit-down dinners and splurges',
    related: ['bbq-and-steak', 'bars', 'patios'],
    test: (p) => !p.drinksOnly && (p.category === 'sit-down' || p.price === '$$$'),
  },
  {
    slug: 'cheap-eats',
    group: 'food',
    title: 'Cheap eats in El Paso',
    seoTitle: 'Cheap Eats in El Paso: Good Food on a Budget',
    intro: 'Every place on our list marked inexpensive, by part of town. Tacos, burritos, pan dulce and plate lunches that will not run up the bill.',
    card: 'Good food for a few dollars, by part of town',
    related: ['tacos', 'mexican-food', 'late-night'],
    test: (p) => p.price === '$' && !p.drinksOnly,
  },
  {
    slug: 'late-night',
    group: 'food',
    title: 'Late-night food in El Paso',
    seoTitle: 'Late-Night Food in El Paso: Open Past Midnight',
    intro:
      'Places on our list whose own posted hours ran to midnight or later on at least some nights when we checked. Hours change, so look at the place’s own page before you go.',
    card: 'Open until midnight or later on some nights',
    related: ['tacos', 'bars', 'cheap-eats'],
    test: (p) => p.meals.includes('late'),
  },
  {
    slug: 'patios',
    group: 'food',
    title: 'Restaurants and bars with patios in El Paso',
    seoTitle: 'El Paso Restaurants and Bars With Patios',
    intro: 'Places on our list that show outdoor seating on their own listing, by part of town.',
    card: 'Outdoor seating, by part of town',
    related: ['breweries', 'bars', 'date-night'],
    more: { label: 'El Paso weather by month', href: '/weather' },
    test: (p) => Boolean(p.perks?.includes('patio')),
  },
  {
    slug: 'kid-friendly',
    group: 'food',
    title: 'Kid-friendly restaurants in El Paso',
    seoTitle: 'Kid-Friendly Restaurants in El Paso',
    intro: 'Places on our list that show a kids’ menu or high chairs on their own listing, by part of town.',
    card: 'Kids’ menus and high chairs, by part of town',
    related: ['things-to-do-with-kids', 'pizza', 'sweets'],
    more: { label: 'El Paso with kids', href: '/guides/el-paso-with-kids' },
    test: (p) => Boolean(p.perks?.includes('kids')),
  },
  {
    slug: 'vegetarian-friendly',
    group: 'food',
    title: 'Vegetarian-friendly restaurants in El Paso',
    seoTitle: 'Vegetarian-Friendly Restaurants in El Paso',
    intro: 'Places on our list with a real choice of vegetarian dishes on their own menu, not just a side salad, by part of town.',
    card: 'A real choice of vegetarian dishes',
    related: ['asian-food', 'world-food', 'coffee'],
    test: (p) => Boolean(p.perks?.includes('veg')),
  },
];

/** Where to eat in each part of town, using the same words as the /eat sections. */
const AREA_SLUGS: Record<string, string> = {
  downtown: 'restaurants-downtown',
  central: 'restaurants-central-el-paso',
  west: 'restaurants-west-side',
  east: 'restaurants-east-side',
  northeast: 'restaurants-northeast',
  lowervalley: 'restaurants-lower-valley',
};

const AREA_SEO: Record<string, string> = {
  downtown: 'Best Restaurants in Downtown El Paso',
  central: 'Best Restaurants in Central El Paso',
  west: 'Best Restaurants on the West Side of El Paso',
  east: 'Best Restaurants on the East Side of El Paso',
  northeast: 'Best Restaurants in Northeast El Paso',
  lowervalley: 'Best Restaurants in the Lower Valley, El Paso',
};

export const AREA_LISTS: FoodList[] = EAT_AREAS.filter((a) => AREA_SLUGS[a.key]).map((a) => ({
  slug: AREA_SLUGS[a.key],
  group: 'area' as const,
  title: a.heading,
  seoTitle: AREA_SEO[a.key],
  intro: a.intro,
  card: `Every place on our list in ${a.name}`,
  related: Object.values(AREA_SLUGS).filter((s) => s !== AREA_SLUGS[a.key]).slice(0, 3),
  test: (p: Place) => a.zones.includes(p.zone),
}));

const INDOORS = new Set(['plaza-theatre', 'la-nube', 'mexican-american-cultural-center']);

export const DO_LISTS: DoList[] = [
  {
    slug: 'outdoor-things-to-do',
    group: 'do',
    title: 'The best outdoor things to do in El Paso',
    seoTitle: 'Best Outdoor Things to Do in El Paso',
    intro: 'Mountains, canyons, wetlands and parks. The outdoor listings on our list, inside the city and close to it.',
    card: 'Mountains, canyons, wetlands and parks',
    related: ['free-things-to-do', 'sunset-spots', 'things-to-do-with-kids'],
    more: { label: 'Parks and trails guide', href: '/guides/parks-and-trails' },
    test: (t) => open(t) && t.category === 'outdoors',
  },
  {
    slug: 'museums',
    group: 'do',
    title: 'The best museums in El Paso',
    seoTitle: 'Best Museums in El Paso, Texas',
    intro: 'Art, history, archaeology and science. Most of the museums on our list are free to walk into.',
    card: 'Art, history and science, most of them free',
    related: ['indoor-things-to-do', 'history', 'free-things-to-do'],
    test: (t) => open(t) && t.category === 'museums',
  },
  {
    slug: 'history',
    group: 'do',
    title: 'Historic places to visit in El Paso',
    seoTitle: 'Historic Places to Visit in El Paso',
    intro: 'Missions older than the United States, an Old West cemetery and the border history that shaped the city. The history listings on our list.',
    card: 'Missions, the Old West and border history',
    related: ['museums', 'downtown-things-to-do', 'free-things-to-do'],
    test: (t) => open(t) && t.category === 'history',
  },
  {
    slug: 'free-things-to-do',
    group: 'do',
    title: 'Free things to do in El Paso',
    seoTitle: 'Free Things to Do in El Paso (Every Listing)',
    intro: 'Every listing on our list that is free to get into, from the downtown museums to the murals and overlooks.',
    card: 'Every free listing, museums to overlooks',
    related: ['museums', 'outdoor-things-to-do', 'cheap-eats'],
    more: { label: 'Our free things to do guide', href: '/guides/free-things-to-do-in-el-paso' },
    test: (t) => open(t) && /^free/i.test(t.cost ?? ''),
  },
  {
    slug: 'things-to-do-with-kids',
    group: 'do',
    title: 'Things to do in El Paso with kids',
    seoTitle: 'Things to Do in El Paso With Kids',
    intro: 'The zoo, a children’s science museum, parks and ballgames. The listings on our list marked for kids and families.',
    card: 'The zoo, La Nube, parks and ballgames',
    related: ['kid-friendly', 'indoor-things-to-do', 'outdoor-things-to-do'],
    more: { label: 'El Paso with kids', href: '/guides/el-paso-with-kids' },
    test: (t) => open(t) && (t.tags.includes('kids') || t.tags.includes('family')),
  },
  {
    slug: 'indoor-things-to-do',
    group: 'do',
    title: 'Indoor things to do in El Paso',
    seoTitle: 'Indoor Things to Do in El Paso: Heat or Rain',
    intro: 'For a 100-degree afternoon or a monsoon storm: the museums, theater and cultural centers on our list.',
    card: 'For a hot afternoon or a rainy one',
    related: ['museums', 'things-to-do-with-kids', 'downtown-things-to-do'],
    more: { label: 'This week’s weather', href: '/weather' },
    test: (t) => open(t) && (t.category === 'museums' || INDOORS.has(t.slug)),
  },
  {
    slug: 'downtown-things-to-do',
    group: 'do',
    title: 'Things to do in downtown El Paso',
    seoTitle: 'Things to Do in Downtown El Paso',
    intro: 'Everything on our list you can reach on foot or by streetcar downtown.',
    card: 'Plazas, murals, museums and the ballpark',
    related: ['restaurants-downtown', 'museums', 'free-things-to-do'],
    more: { label: 'Downtown on foot', href: '/guides/downtown-on-foot' },
    test: (t) => open(t) && (t.zone === 'Downtown' || t.category === 'downtown' || t.tags.includes('downtown')),
  },
  {
    slug: 'sunset-spots',
    group: 'do',
    title: 'Where to watch the sunset in El Paso',
    seoTitle: 'Best Sunset Spots in El Paso',
    intro: 'The listings on our list that are known for the sunset. See tonight’s sunset time on our sunset page.',
    card: 'Overlooks and canyons for the evening light',
    related: ['outdoor-things-to-do', 'free-things-to-do', 'date-night'],
    more: { label: 'Tonight’s sunset time', href: '/sunset' },
    test: (t) => open(t) && t.tags.includes('sunset'),
  },
  {
    slug: 'day-trips',
    group: 'do',
    title: 'The best day trips from El Paso',
    seoTitle: 'Best Day Trips From El Paso',
    intro: 'White sand dunes, national parks and an old New Mexico plaza, each within a few hours’ drive.',
    card: 'White Sands, the Guadalupes and Old Mesilla',
    related: ['outdoor-things-to-do', 'sunset-spots', 'history'],
    more: { label: 'Day trips guide', href: '/guides/day-trips-from-el-paso' },
    test: (t) => open(t) && t.category === 'daytrip',
  },
];

export const BEST_LISTS: BestList[] = [...FOOD_LISTS, ...AREA_LISTS, ...DO_LISTS];

export const LIST_GROUPS: { group: ListGroup; title: string }[] = [
  { group: 'food', title: 'Food and drink' },
  { group: 'area', title: 'By part of town' },
  { group: 'do', title: 'Things to do' },
];

export function getList(slug: string): BestList | undefined {
  return BEST_LISTS.find((l) => l.slug === slug);
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

/** The places on a food list: the city-defining ones first, then A to Z. */
export function placesFor(list: FoodList): Place[] {
  return PLACES.filter(list.test).sort((a, b) => Number(Boolean(b.canon)) - Number(Boolean(a.canon)) || byName(a, b));
}

/** The things on a do list: the city-defining ones first, then A to Z. */
export function thingsFor(list: DoList): Thing[] {
  return THINGS.filter(list.test).sort((a, b) => Number(Boolean(b.canon)) - Number(Boolean(a.canon)) || byName(a, b));
}

export function listSize(list: BestList): number {
  return list.group === 'do' ? thingsFor(list).length : placesFor(list).length;
}

/** Long food lists read better by part of town. */
export function byZone(places: Place[]): { zone: Zone; places: Place[] }[] {
  return ZONE_ORDER.map((zone) => ({ zone, places: places.filter((p) => p.zone === zone) })).filter((g) => g.places.length);
}

/** The lists a place shows up on, for links from its own page. */
export function listsForPlace(p: Place): FoodList[] {
  return [...FOOD_LISTS, ...AREA_LISTS].filter((l) => l.test(p));
}

/** The lists a thing to do shows up on. */
export function listsForThing(t: Thing): DoList[] {
  return DO_LISTS.filter((l) => l.test(t));
}
