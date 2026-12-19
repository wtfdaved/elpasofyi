/** Where to stay. Downtown-weighted, because that is where staying here works best. */

export interface Stay {
  slug: string;
  name: string;
  kind: string;
  area: string;
  price: '$' | '$$' | '$$$';
  blurb: string;
  why: string[];
  note?: string;
  /** Street address from the hotel's own site (or a listing that matches it), checked Dec 19, 2026. */
  address?: string;
  /** False where Stay22 cannot be trusted to find this exact property. */
  bookable?: boolean;
  /** Who it suits, in a few words, drawn from the reasons below. */
  bestFor: string;
  /** The property's own site, where a visitor can book direct. */
  website?: string;
}

export const STAYS: Stay[] = [
  {
    slug: 'hotel-paso-del-norte',
    bestFor: 'A splurge with history',
    address: '10 Henry Trost Ct, El Paso, TX 79901',
    name: 'Hotel Paso del Norte',
    kind: 'Historic luxury hotel',
    area: 'Downtown',
    price: '$$$',
    blurb: 'The 1912 landmark — the one with the Tiffany stained-glass dome over the bar — restored and reopened as an Autograph Collection hotel.',
    why: [
      'The dome is the single most beautiful room in El Paso, and you can sit under it with a drink.',
      'Steps from the Plaza Theatre, the convention center and San Jacinto Plaza.',
    ],
  },
  {
    slug: 'plaza-hotel-pioneer-park',
    bestFor: 'Rooftop drinks and views',
    address: '106 W Mills Ave, El Paso, TX 79901',
    name: 'Plaza Hotel Pioneer Park',
    kind: 'Art Deco hotel',
    area: 'Downtown',
    price: '$$$',
    blurb: 'A 1930 Art Deco tower that sat empty for decades, restored top to bottom and reopened as a hotel with a rooftop bar.',
    why: [
      'The best rooftop view of downtown and the mountains in the city.',
      'A genuine preservation story — this building was nearly lost.',
    ],
  },
  {
    slug: 'hotel-indigo-el-paso',
    bestFor: 'A ballgame weekend',
    address: '325 N Kansas St, El Paso, TX 79901',
    name: 'Hotel Indigo El Paso Downtown',
    kind: 'Boutique hotel',
    area: 'Downtown',
    price: '$$',
    blurb: 'A 1917 building converted into a boutique property, a few blocks from the ballpark.',
    why: ['Walkable to Southwest University Park and Union Plaza.', 'Mid-price downtown, which is a short list.'],
  },
  {
    slug: 'stanton-house',
    bestFor: 'Design lovers',
    address: '209 N Stanton St, El Paso, TX 79901',
    name: 'The Stanton House',
    kind: 'Design boutique',
    area: 'Downtown',
    price: '$$$',
    blurb: 'A small, design-forward downtown hotel with an art collection and a rooftop.',
    why: ['The most style-conscious room in the city.', 'Small enough that the service is personal.'],
  },
  {
    slug: 'gardner-hotel',
    bestFor: 'A budget stay downtown',
    address: '311 E Franklin Ave, El Paso, TX 79901',
    name: 'The Gardner Hotel',
    kind: 'Historic budget hotel & hostel',
    area: 'Downtown',
    price: '$',
    blurb: 'Open since 1922 and the oldest continuously operating hotel in El Paso, with hostel-style rooms alongside private ones.',
    why: ['Cheap, central, and full of history — John Dillinger stayed here.', 'The budget downtown option that is not a compromise on location.'],
    note: 'Basic by design. Come for the price and the history, not the amenities.',
  },
  {
    slug: 'ardovinos-desert-crossing-stay',
    bestFor: 'Something different',
    address: '1 Ardovino Dr, Sunland Park, NM 88063',
    bookable: false,
    name: "Ardovino's Desert Crossing",
    kind: 'Vintage trailers',
    area: 'Sunland Park, New Mexico',
    price: '$$',
    website: 'https://ardovinos.com',
    blurb: 'Ardovino’s Roadside Inn: a few restored vintage travel trailers on the desert compound at the state line, with the restaurant a short walk away.',
    why: ['Sleep in a refurbished trailer and walk over for weekend brunch.', 'The quiet, out-of-town option that is still 15 minutes from downtown.'],
    note: 'It is in New Mexico, and the trailers book through Ardovino’s own site. The restaurant serves dinner Thursday to Saturday and brunch on weekends, per its site in December 2026.',
  },
];
