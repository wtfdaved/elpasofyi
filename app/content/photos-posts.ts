import type { Photo } from './photos';

/**
 * Lead photos for Dispatch posts (`news/<slug>`) and the guides that had none.
 *
 * Only free-license pictures: Unsplash (Unsplash License, credit given anyway)
 * or Wikimedia Commons (credit and license as the file page asks). Both are
 * served from the source's own image servers at a fixed size, so nothing big
 * ships with the site:
 * - Unsplash: `unsplash()` asks images.unsplash.com for a 1200 x 675 crop in
 *   WebP or AVIF.
 * - Commons: `commons()` uses the 1280px thumbnail Commons already keeps.
 *
 * A new post needs an entry here too. `npm test` fails until it has one.
 */

const UNSPLASH_LICENSE = { license: 'Unsplash License', licenseUrl: 'https://unsplash.com/license' };

function unsplash(
  id: string,
  page: string,
  author: string,
  alt: string,
  crop?: 'top' | 'bottom',
): Photo {
  const params = new URLSearchParams({ w: '1200', h: '675', fit: 'crop', auto: 'format', q: '70' });
  if (crop) params.set('crop', crop);
  return {
    src: `https://images.unsplash.com/${id}?${params.toString()}`,
    alt,
    width: 1200,
    height: 675,
    author,
    ...UNSPLASH_LICENSE,
    sourceUrl: `https://unsplash.com/photos/${page}`,
  };
}

/** `thumb` is the Commons thumbnail path after /thumb/, ending in the file name part. */
function commons(
  thumb: string,
  file: string,
  size: { w: number; h: number; at?: number },
  credit: { author: string; license: string; licenseUrl?: string },
  alt: string,
): Photo {
  const at = size.at ?? 1280;
  return {
    src: `https://upload.wikimedia.org/wikipedia/commons/thumb/${thumb.replace('{w}', String(at))}`,
    alt,
    width: at,
    height: Math.round((at * size.h) / size.w),
    ...credit,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${file}`,
  };
}

const BY = (n: string) => ({ license: `CC BY ${n}`, licenseUrl: `https://creativecommons.org/licenses/by/${n}` });
const BY_SA = (n: string) => ({ license: `CC BY-SA ${n}`, licenseUrl: `https://creativecommons.org/licenses/by-sa/${n}` });
const PD = { license: 'Public domain' };
const HABS = 'Historic American Buildings Survey';

/** Checked on Unsplash and Wikimedia Commons, December 26, 2026. */
export const POST_PHOTOS: Record<string, Photo> = {
  // ── The Dispatch ──────────────────────────────────────────────────────────
  'news/free-things-to-do-in-el-paso-january-2027': commons(
    '3/32/UTEP_Centennial_Plaza_and_Lhakhang_Cultural_Center.jpg/{w}px-UTEP_Centennial_Plaza_and_Lhakhang_Cultural_Center.jpg',
    'UTEP_Centennial_Plaza_and_Lhakhang_Cultural_Center.jpg',
    { w: 5184, h: 3456 },
    { author: 'Visit El Paso', ...BY('2.0') },
    'The Bhutanese-style Lhakhang on UTEP\u2019s Centennial Plaza',
  ),
  'news/wyler-tramway-transfer-tpwd-january-2027': commons(
    '1/13/Looking_north_from_Ranger_Peak.jpg/{w}px-Looking_north_from_Ranger_Peak.jpg',
    'Looking_north_from_Ranger_Peak.jpg',
    { w: 1632, h: 1224 },
    { author: 'B575', ...BY_SA('3.0') },
    'The view north along the Franklin Mountains from Ranger Peak, where the old tramway ends',
  ),
  'news/where-to-watch-sun-bowl-2026-el-paso': unsplash(
    'photo-1671368913134-c211bc02487f',
    'a-group-of-people-sitting-at-a-bar-watching-tv-6I-HWjwn-hk',
    'Amit Lahav',
    'People at a bar counter watching a game on the TVs above',
  ),
  'news/where-to-buy-tamales-el-paso-holidays': unsplash(
    'photo-1548078835-cb7d27702c1f',
    'woman-sitting-beside-wrap-foods-in-gray-stainless-steel-cooking-pot-Dji88DmcAkE',
    'Dennis Schrader',
    'Steaming corn-husk tamales piled in a big metal pot',
  ),
  'news/el-paso-events-dec-26-jan-3-2026': unsplash(
    'photo-1526478806334-5fd488fcaabc',
    'three-people-playing-assorted-instruments-on-stage-_uDj_lyPVpA',
    'Rocco Dipoppa',
    'Three musicians playing on a small stage',
  ),
  'news/free-things-to-do-in-el-paso-this-winter': unsplash(
    'photo-1596761872553-ab93e105a2ab',
    'yellow-and-white-string-lights-hXZJWskqRwY',
    'Ivan Calderon',
    'Strings of colored lights glowing over a street at night in El Paso',
  ),
  'news/things-to-do-el-paso-january-2027': unsplash(
    'photo-1695783170256-a1ae821a94b9',
    'a-city-intersection-with-a-bus-and-cars-vbxMugECB_8',
    'Grace Estrada',
    'The El Paso streetcar passing an old two-story building downtown',
  ),
  'news/el-paso-events-dec-22-jan-2-2026': unsplash(
    'photo-1639610806386-661d00972b55',
    'a-table-topped-with-lots-of-decorated-cookies-bbkqplzRVJw',
    'Isabela Kronemberger',
    'A table covered in decorated holiday cookies',
  ),
  'news/sun-bowl-2026-game-day-guide': commons(
    '2/20/El_Paso_Sun_Bowl_Stadium.jpg/{w}px-El_Paso_Sun_Bowl_Stadium.jpg',
    'El_Paso_Sun_Bowl_Stadium.jpg',
    { w: 13600, h: 9792 },
    { author: 'Quintin Soloviev', ...BY('4.0') },
    'Sun Bowl Stadium set into the hillside below the Franklin Mountains',
  ),
  'news/el-paso-events-dec-23-26-2026': unsplash(
    'photo-1569231290377-072234d3ee57',
    'man-playing-saxophone-on-stage-BY_KyTwTKq4',
    'dimitri.photography',
    'A saxophonist playing on stage',
  ),
  'news/el-paso-events-dec-21-jan-1-2026': unsplash(
    'photo-1763629615369-502781fab8ad',
    'several-lit-candles-glowing-in-the-dark-qxabjYKd5Do',
    'Philippe Bontemps',
    'Candles glowing in the dark',
  ),
  'news/el-paso-county-holiday-closures-2026': unsplash(
    'photo-1621483074668-8b3df8586ec3',
    'city-with-high-rise-buildings-during-daytime-txKlKirZtgU',
    'Chris Carzoli',
    'Downtown El Paso\u2019s towers in afternoon light, with El Paso High School in front',
  ),
  'news/el-paso-holiday-week-events-2026': unsplash(
    'photo-1772549074982-ac3611dabe9b',
    'glowing-star-decoration-atop-a-building-at-dusk-taIlicNcUgg',
    'Bryan Ramos',
    'The Star on the Mountain lit above rooftops at dusk',
  ),
  'news/kress-market-opens-downtown': commons(
    "3/36/Kress_Building%2C_northwest_corner_of_North_Oregon_and_Mills_Ave._-_South_El_Paso_Street_Historic_District%2C_South_El_Paso%2C_South_Oregon_and_South_Santa_Fe_Streets%2C_El_Paso%2C_El_Paso_HABS_TEX%2C71-ELPA%2C4-78.tif/lossy-page1-{w}px-thumbnail.tif.jpg",
    'Kress_Building,_northwest_corner_of_North_Oregon_and_Mills_Ave._-_South_El_Paso_Street_Historic_District,_South_El_Paso,_South_Oregon_and_South_Santa_Fe_Streets,_El_Paso,_El_Paso_HABS_TEX,71-ELPA,4-78.tif',
    { w: 5000, h: 4025 },
    { author: HABS, ...PD },
    'A black-and-white survey photo of the Kress building on the corner of Oregon Street and Mills Avenue',
  ),
  'news/whats-open-christmas-day-el-paso-2026': unsplash(
    'photo-1722434125897-a2443f5c753e',
    'a-city-street-at-night-with-buildings-lit-up-IlysRyedDzE',
    'Bryan Ramos',
    'A quiet downtown El Paso street at night under lit-up towers',
  ),
  'news/new-years-eve-el-paso-2026': unsplash(
    'photo-1713504899763-8ac9d578a309',
    'a-night-view-of-a-city-with-lots-of-lights-Dhyq-3QDTIE',
    'Greg Bulla',
    'Downtown El Paso and the city lights climbing the hills at night',
  ),
  'news/sun-bowl-week-smu-ucla-khalid': commons(
    'e/e8/Sun_Bowl_%28241231-A-KX494-4517%29.jpg/{w}px-Sun_Bowl_%28241231-A-KX494-4517%29.jpg',
    'Sun_Bowl_(241231-A-KX494-4517).jpg',
    { w: 9504, h: 6336 },
    { author: 'Sgt. Marquis McCants, U.S. Army', ...PD },
    'A quarterback running for a first down at the Sun Bowl on December 31, 2024',
  ),
  'news/old-el-paso-sun-bowl': commons(
    '2/29/2014_Hyundai_Sun_Bowl.jpg/{w}px-2014_Hyundai_Sun_Bowl.jpg',
    '2014_Hyundai_Sun_Bowl.jpg',
    { w: 4726, h: 3372 },
    { author: 'Visit El Paso', ...BY('2.0') },
    'Fans filling the stands at the 2014 Sun Bowl',
  ),
  'news/wyler-tramway-rebuild': commons(
    '7/7e/Wyler_Aerial_Tramway.jpg/{w}px-Wyler_Aerial_Tramway.jpg',
    'Wyler_Aerial_Tramway.jpg',
    { w: 1632, h: 1224 },
    { author: 'B575', ...BY_SA('3.0') },
    'A Wyler Aerial Tramway gondola on its cable above the rocky mountainside',
  ),
  'news/downtown-museum-district': commons(
    '0/09/Digital_Wall_at_the_El_Paso_Museum_of_History.jpg/{w}px-Digital_Wall_at_the_El_Paso_Museum_of_History.jpg',
    'Digital_Wall_at_the_El_Paso_Museum_of_History.jpg',
    { w: 5312, h: 2988 },
    { author: 'Susan Barnum', ...BY_SA('4.0') },
    'The Digital Wall at the entrance of the El Paso Museum of History',
  ),
  'news/best-winter-hikes-near-el-paso': unsplash(
    'photo-1583123720148-96d2ec1bce32',
    'brown-rock-formation-under-blue-sky-during-night-time-D4yHZyZwmZ0',
    'Leonardo Corral',
    'The Milky Way over the rock formations at Hueco Tanks',
  ),
  'news/mlk-day-2027-el-paso': unsplash(
    'photo-1617292793731-a12d8b6ac145',
    'man-statue-under-white-clouds-during-daytime-VqacC7cJGY8',
    'Raffaele Nicolussi',
    'The Martin Luther King Jr. Memorial in Washington, D.C., under a cloudy sky',
  ),
  'news/three-kings-day-rosca-de-reyes-el-paso-2027': unsplash(
    'photo-1617859047277-9f47d2bd9696',
    'white-ceramic-plate-with-brown-and-white-bread-OKVy56rFemo',
    'GERARDO MR',
    'Mexican pan dulce conchas on a white plate',
  ),
  'news/proof-and-press-downtown-gardner-hotel': unsplash(
    'photo-1559496417-e7f25cb247f3',
    'clear-drinking-glass-with-coffee-on-top-of-white-table-IhqDpFz7I8Q',
    'Jarek Ceborski',
    'An iced coffee in a clear glass on a white table',
  ),
  'news/whats-open-new-years-day-el-paso-2027': unsplash(
    'photo-1765498068867-6865fb0e4a38',
    'white-sand-dunes-with-distant-mountains-under-a-pale-sky-4l1TgqxNjzA',
    'Royce Fonseca',
    'White sand dunes with distant mountains under a pale sky',
  ),
  'news/new-restaurants-el-paso-december-2026': unsplash(
    'photo-1731090389462-351421240be9',
    'a-burrito-cut-in-half-on-a-plate-3b4X4tqij1A',
    'Snappr',
    'A burrito cut in half on a plate',
  ),
  'news/el-paso-tacos-statewide': unsplash(
    'photo-1768716575089-7ba787da9afb',
    'three-tacos-with-lime-wedges-in-a-white-box-4xwEQ6IIubA',
    'Joshua Soliz',
    'Three tacos with onion, cilantro and lime wedges',
  ),
  'news/september-in-el-paso': commons(
    '4/4d/El_Paso_Mountains_Pano_%2816694134547%29.jpg/{w}px-El_Paso_Mountains_Pano_%2816694134547%29.jpg',
    'El_Paso_Mountains_Pano_(16694134547).jpg',
    { w: 2400, h: 1200 },
    { author: 'David~O', ...BY('2.0') },
    'A wide view of the mountains around El Paso',
  ),
  'news/where-to-get-real-el-paso-news': commons(
    "2/2c/El_Paso_Times_Building%2C_223_South_Oregon_St.%2C_east_elevation_-_South_El_Paso_Street_Historic_District%2C_South_El_Paso%2C_South_Oregon_and_South_Santa_Fe_Streets%2C_El_Paso%2C_El_Paso_HABS_TEX%2C71-ELPA%2C4-73.tif/lossy-page1-{w}px-thumbnail.tif.jpg",
    'El_Paso_Times_Building,_223_South_Oregon_St.,_east_elevation_-_South_El_Paso_Street_Historic_District,_South_El_Paso,_South_Oregon_and_South_Santa_Fe_Streets,_El_Paso,_El_Paso_HABS_TEX,71-ELPA,4-73.tif',
    { w: 4055, h: 5000, at: 960 },
    { author: HABS, ...PD },
    'A black-and-white survey photo of the old El Paso Times building on South Oregon Street',
  ),
  'news/chile-season-in-the-borderland': unsplash(
    'photo-1727153488884-9a2cd3005478',
    'a-sign-that-says-hatch-and-chile-on-it-AcufrJ-lx6A',
    'Thomas Fore',
    'A weathered hand-painted sign that reads Hatch Chile',
    'top',
  ),
  'news/monsoon-season-explained': unsplash(
    'photo-1559571773-6271bd8fe553',
    'lightning-hitting-mountain-9aFnPJZxqA0',
    'Mike Lewinski',
    'Lightning striking distant mountains under a summer storm',
  ),
  'news/summer-heat-playbook': unsplash(
    'photo-1520968869663-678928035aa1',
    'dessert-mountain-1_ZZ8VgPbjM',
    'Aiden Frazier',
    'Red desert ridges of the Franklin Mountains in hard late sun',
  ),
  'news/how-a-chihuahuas-night-works': commons(
    '5/5d/El_Paso_Chihuahua_Stadium_game_day_May_22%2C_2026.jpg/{w}px-El_Paso_Chihuahua_Stadium_game_day_May_22%2C_2026.jpg',
    'El_Paso_Chihuahua_Stadium_game_day_May_22,_2026.jpg',
    { w: 4080, h: 3060 },
    { author: 'Megalibrarygirl', ...BY_SA('4.0') },
    'A Chihuahuas game at Southwest University Park, seen from the outfield lawn',
  ),
  'news/what-we-are-building': unsplash(
    'photo-1707863313405-0a153bef3383',
    'a-view-of-a-city-at-sunset-from-a-hill-KALWGRa7l0s',
    'Raul Miranda',
    'Downtown El Paso under a pink sunset sky',
  ),

  // ── Guides that had no photo ──────────────────────────────────────────────
  'guides/tex-mex-crawl': unsplash(
    'photo-1599974579688-8dbdd335c77f',
    'beef-tacos-with-onion-and-cilantro-z_PfaGzeN9E',
    'Jeswin Thomas',
    'Beef tacos topped with chopped onion and cilantro',
  ),
  'guides/day-trips-from-el-paso': commons(
    '7/70/Sunset_on_U.S._62-U.S._180_east_of_El_Paso%2C_Texas_LCCN2014630803.tif/lossy-page1-{w}px-Sunset_on_U.S._62-U.S._180_east_of_El_Paso%2C_Texas_LCCN2014630803.tif.jpg',
    'Sunset_on_U.S._62-U.S._180_east_of_El_Paso,_Texas_LCCN2014630803.tif',
    { w: 7360, h: 4912 },
    { author: 'Carol M. Highsmith', ...PD },
    'Sunset over the open desert along U.S. 62/180 east of El Paso',
  ),
  'guides/weather-and-when-to-visit': commons(
    '4/4f/El_Paso_and_Franklin_Mountains_with_snow.jpg/{w}px-El_Paso_and_Franklin_Mountains_with_snow.jpg',
    'El_Paso_and_Franklin_Mountains_with_snow.jpg',
    { w: 2700, h: 1895 },
    { author: 'Dicklyon', ...BY_SA('4.0') },
    'El Paso and the Franklin Mountains dusted with snow',
  ),
  'guides/jobs-and-training': commons(
    "f/f9/Kiki%27s_restaurant_El_Paso_TX_September_2022.jpg/{w}px-Kiki%27s_restaurant_El_Paso_TX_September_2022.jpg",
    "Kiki%27s_restaurant_El_Paso_TX_September_2022.jpg",
    { w: 3072, h: 4080, at: 960 },
    { author: 'Megalibrarygirl', ...BY_SA('4.0') },
    'A Now Hiring sign over Kiki\u2019s Mexican Restaurant on a quiet El Paso street',
  ),
};
