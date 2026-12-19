/**
 * Map pins. Each one is the US Census Geocoder's match for the listing's street address
 * (https://geocoding.geo.census.gov), checked December 19, 2026. For things to do, the
 * address comes from the source in `addressSource`. A listing without an entry has no pin,
 * usually because it has several locations or no street address the geocoder could match.
 *
 * Keys are the page path without the leading slash: `eat/<slug>`, `do/<slug>` or `stay/<slug>`.
 */

export interface Pin {
  lat: number;
  lng: number;
  /** The address the geocoder matched. */
  matched: string;
  /** Where the street address came from, when it is not in the listing itself. */
  addressSource?: string;
}

export const PINS_CHECKED = '2026-12-19';

export const PINS: Record<string, Pin> = {
  'eat/l-and-j-cafe': { lat: 31.779561, lng: -106.450551, matched: '3622 E MISSOURI AVE, EL PASO, TX, 79903' },
  'eat/kikis-restaurant-bar': { lat: 31.800626, lng: -106.461454, matched: '2719 N PIEDRAS ST, EL PASO, TX, 79930' },
  'eat/carnitas-queretaro': { lat: 31.736558, lng: -106.292971, matched: '1451 N ZARAGOZA RD, EL PASO, TX, 79936' },
  'eat/julios-cafe-corona': { lat: 31.748215, lng: -106.338963, matched: '8050 GATEWAY BLVD E, EL PASO, TX, 79907' },
  'eat/lucys-cafe': { lat: 31.791376, lng: -106.508023, matched: '4119 N MESA ST, EL PASO, TX, 79902' },
  'eat/elemi': { lat: 31.69907, lng: -106.222404, matched: '13500 EASTLAKE RD, HORIZON CITY, TX, 79928' },
  'eat/taconeta': { lat: 31.764582, lng: -106.490701, matched: '311 MONTANA AVE, EL PASO, TX, 79902' },
  'eat/el-botanero-mariscos': { lat: 31.694171, lng: -106.258533, matched: '12150 RADIANCE RD, EL PASO, TX, 79928' },
  'eat/taqueria-el-cometa': { lat: 31.79185, lng: -106.508174, matched: '4131 N MESA ST, EL PASO, TX, 79902' },
  'eat/cafe-central': { lat: 31.758339, lng: -106.4881, matched: '109 N OREGON ST, EL PASO, TX, 79901' },
  'eat/anson-11': { lat: 31.759121, lng: -106.488627, matched: '303 N OREGON ST, EL PASO, TX, 79901' },
  'eat/sushiitto': { lat: 31.761746, lng: -106.489817, matched: '601 N MESA ST, EL PASO, TX, 79901' },
  'eat/west-texas-chophouse': { lat: 31.781698, lng: -106.392861, matched: '1135 AIRWAY BLVD, EL PASO, TX, 79925' },
  'eat/twisted-fork': { lat: 31.850158, lng: -106.554342, matched: '631 N RESLER DR, EL PASO, TX, 79912' },
  'eat/ripe-eatery': { lat: 31.863872, lng: -106.548403, matched: '910 E REDD RD, EL PASO, TX, 79912' },
  'eat/lamezze': { lat: 31.759527, lng: -106.486367, matched: '210 N STANTON ST, EL PASO, TX, 79901' },
  'eat/ardovinos-desert-crossing': { lat: 31.79225, lng: -106.557265, matched: '1 ARDOVINOS DR, SUNLAND PARK, NM, 88063' },
  'eat/state-line': { lat: 31.811355, lng: -106.559536, matched: '1222 SUNLAND PARK DR, EL PASO, TX, 79922' },
  'eat/the-garrison': { lat: 31.758493, lng: -106.485617, matched: '420 E SAN ANTONIO AVE, EL PASO, TX, 79901' },
  'eat/the-tiki-room': { lat: 31.757217, lng: -106.493212, matched: '115 DURANGO ST, EL PASO, TX, 79901' },
  'eat/rosewood': { lat: 31.758475, lng: -106.485692, matched: '412 E SAN ANTONIO AVE, EL PASO, TX, 79901' },
  'eat/the-tap': { lat: 31.758466, lng: -106.485729, matched: '408 E SAN ANTONIO AVE, EL PASO, TX, 79901' },
  'eat/rosas-cantina': { lat: 31.805128, lng: -106.543426, matched: '3454 DONIPHAN DR, EL PASO, TX, 79922' },
  'eat/hope-and-anchor': { lat: 31.788845, lng: -106.506969, matched: '4012 N MESA ST, EL PASO, TX, 79902' },
  'eat/the-hoppy-monk': { lat: 31.792788, lng: -106.508722, matched: '4141 N MESA ST, EL PASO, TX, 79902' },
  'eat/deadbeach-brewery': { lat: 31.755106, lng: -106.492544, matched: '406 DURANGO ST, EL PASO, TX, 79901' },
  'eat/blazing-tree-brewery': { lat: 31.768036, lng: -106.298376, matched: '11380 MONTWOOD DR, EL PASO, TX, 79936' },
  'eat/kinleys-house-coffee': { lat: 31.773537, lng: -106.500209, matched: '2231 N MESA ST, EL PASO, TX, 79902' },
  'eat/savage-goods': { lat: 31.765553, lng: -106.494492, matched: '1201 N OREGON ST, EL PASO, TX, 79902' },
  'eat/salt-and-honey': { lat: 31.764234, lng: -106.478891, matched: '1125 TEXAS AVE, EL PASO, TX, 79901' },
  'eat/bowie-bakery': { lat: 31.753591, lng: -106.474544, matched: '901 S PARK ST, EL PASO, TX, 79901' },
  'do/el-paso-zoo': { lat: 31.767507, lng: -106.444716, matched: '4001 E PAISANO DR, EL PASO, TX, 79905', addressSource: 'https://visitelpaso.com/places/el-paso-zoo' },
  'do/el-paso-museum-of-history': { lat: 31.759518, lng: -106.491682, matched: '510 N SANTA FE ST, EL PASO, TX, 79901', addressSource: 'https://visitelpaso.com/places/el-paso-museum-of-history' },
  'do/el-paso-holocaust-museum': { lat: 31.762286, lng: -106.491615, matched: '715 N OREGON ST, EL PASO, TX, 79902', addressSource: 'https://visitelpaso.com/places/el-paso-holocaust-museum-study-center' },
  'do/chamizal-national-memorial': { lat: 31.767914, lng: -106.458147, matched: '800 S SAN MARCIAL ST, EL PASO, TX, 79905', addressSource: 'https://www.nps.gov/cham/planyourvisit/directions.htm' },
  'do/magoffin-home': { lat: 31.762691, lng: -106.477652, matched: '1117 MAGOFFIN AVE, EL PASO, TX, 79901', addressSource: 'https://thc.texas.gov/historic-sites/magoffin-home' },
  'do/san-jacinto-plaza': { lat: 31.758681, lng: -106.488876, matched: '114 W MILLS AVE, EL PASO, TX, 79901', addressSource: 'https://visitelpaso.com/places/san-jacinto-plaza' },
  'do/la-nube': { lat: 31.759209, lng: -106.490234, matched: '201 W MAIN DR, EL PASO, TX, 79901', addressSource: 'https://la-nube.org' },
  'do/concordia-cemetery': { lat: 31.781586, lng: -106.449515, matched: '3700 E YANDELL DR, EL PASO, TX, 79903', addressSource: 'https://concordiacemetery.org/' },
  'do/hueco-tanks': { lat: 31.90215, lng: -106.048232, matched: '6900 HUECO TANKS RD, EL PASO, TX, 79938', addressSource: 'https://tpwd.texas.gov/state-parks/hueco-tanks' },
  'do/el-paso-mission-trail': { lat: 31.691186, lng: -106.327929, matched: '131 S ZARAGOZA RD, EL PASO, TX, 79907', addressSource: 'https://www.nps.gov/places/ysleta-mission.htm' },
  'do/keystone-heritage-park': { lat: 31.820765, lng: -106.564732, matched: '4220 DONIPHAN DR, EL PASO, TX, 79922', addressSource: 'https://visitelpaso.com/places/keystone-heritage-desert-botanical-park' },
  'do/utep-miners': { lat: 31.772816, lng: -106.509504, matched: '2701 SUN BOWL DR, EL PASO, TX, 79902', addressSource: 'https://visitelpaso.com/places/sun-bowl-stadium' },
  'do/sunland-park-racetrack': { lat: 31.803322, lng: -106.558347, matched: '1200 FUTURITY DR, SUNLAND PARK, NM, 88063', addressSource: 'https://www.gcb.nm.gov/?p=10771' },
  'do/franklin-mountains-state-park': { lat: 31.909681, lng: -106.521196, matched: '2900 TOM MAYS PARK ACCESS RD, EL PASO, TX, 79911', addressSource: 'https://tpwd.texas.gov/state-parks/franklin-mountains' },
  'eat/aurellias-bottle-shop-brewhouse': { lat: 31.882854, lng: -106.570948, matched: '1620 N RESLER DR, EL PASO, TX, 79912' },
  'eat/old-sheepdog-brewery': { lat: 31.775402, lng: -106.445575, matched: '3900 ROSA AVE, EL PASO, TX, 79905' },
  'eat/mountain-star-brewing': { lat: 31.749290, lng: -106.325367, matched: '11135 PELLICANO DR, EL PASO, TX, 79935' },
  'eat/casa-cafetzin': { lat: 31.791024, lng: -106.507932, matched: '4111 N MESA ST, EL PASO, TX, 79902' },
  'eat/2ten-coffee-roasters': { lat: 31.835779, lng: -106.575535, matched: '145 E SUNSET RD, EL PASO, TX, 79922' },
  'do/zin-valle-vineyards': { lat: 31.926483, lng: -106.628328, matched: '7315 STATE HWY 28, CANUTILLO, TX, 79835', addressSource: 'https://visitelpaso.com/places/zin-valle-vineyards' },
  'do/centennial-museum': { lat: 31.769420, lng: -106.506513, matched: '610 W UNIVERSITY AVE, EL PASO, TX, 79902', addressSource: 'https://www.utep.edu/centennial-museum/About/about.html' },
  'do/mexican-american-cultural-center': { lat: 31.758560, lng: -106.493509, matched: '201 W FRANKLIN AVE, EL PASO, TX, 79901', addressSource: 'https://www.epmacc.org' },
  'eat/cafe-mayapan': { lat: 31.770968, lng: -106.468199, matched: '2000 TEXAS AVE, EL PASO, TX, 79901', addressSource: 'https://visitelpaso.com/places/cafe-mayapan' },
  'eat/kress-market': { lat: 31.75917, lng: -106.488369, matched: '110 E MILLS AVE, EL PASO, TX, 79901' },
  'stay/hotel-paso-del-norte': { lat: 31.758258, lng: -106.489189, matched: '101 S EL PASO ST, EL PASO, TX, 79901', addressSource: 'https://archipediavm.upress.virginia.edu/buildings/TX-02-EP13 (the building’s historic street address; the hotel now uses 10 Henry Trost Ct, which the geocoder could not match)' },
  'stay/plaza-hotel-pioneer-park': { lat: 31.75871, lng: -106.488854, matched: '106 W MILLS AVE, EL PASO, TX, 79901' },
  'stay/hotel-indigo-el-paso': { lat: 31.760826, lng: -106.486327, matched: '325 N KANSAS ST, EL PASO, TX, 79901' },
  'stay/stanton-house': { lat: 31.759445, lng: -106.486463, matched: '209 N STANTON ST, EL PASO, TX, 79901' },
  'stay/gardner-hotel': { lat: 31.761689, lng: -106.488146, matched: '311 E FRANKLIN AVE, EL PASO, TX, 79901' },
  'stay/ardovinos-desert-crossing-stay': { lat: 31.79225, lng: -106.557265, matched: '1 ARDOVINOS DR, SUNLAND PARK, NM, 88063' },
};
