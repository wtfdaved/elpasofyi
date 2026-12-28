import { POST_PHOTOS } from './photos-posts';

/**
 * Photos. Only freely licensed pictures go here (Wikimedia Commons, Unsplash or
 * the site's own), each with its author, license and source page, because the
 * credit line on the page is part of the license.
 *
 * Keys are the page path without the leading slash: `do/<slug>`,
 * `neighborhoods/<slug>`, `guides/<slug>`, `news/<slug>`, or `stay/<slug>` for a hotel on /stay. A page with no entry shows no photo.
 * Lead photos for Dispatch posts, and for guides added since December 26, 2026, live in photos-posts.ts.
 */

export interface Photo {
  /** Full image URL. */
  src: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  width: number;
  height: number;
  /** The author as the source credits them. */
  author: string;
  /** License name as the source gives it, like "CC BY-SA 4.0" or "Public domain". */
  license: string;
  licenseUrl?: string;
  /** The file's own page, like its Wikimedia Commons file page. */
  sourceUrl: string;
}

/** Checked on Wikimedia Commons, December 19, 2026. */
export const PHOTOS: Record<string, Photo> = {
  'stay/hotel-paso-del-norte': {
    src: "/photos/stay/hotel-paso-del-norte.webp",
    alt: "The Tiffany stained-glass dome over the bar at Hotel Paso del Norte",
    width: 1200,
    height: 801,
    author: "Carol M. Highsmith",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tiffany_glass_dome_in_the_Dome_Bar_of_the_Hotel_Camino_Real_in_El_Paso,_Texas_LCCN2014630865.tif",
  },
  'stay/plaza-hotel-pioneer-park': {
    src: "/photos/stay/plaza-hotel-pioneer-park.webp",
    alt: "The brick Plaza Hotel tower at dusk, lit from below",
    width: 1200,
    height: 1789,
    author: "Xnatedawgx",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Plaza_Hotel,_El_Paso,_TX_2022-05-29.jpg",
  },
  'do/franklin-mountains-state-park': {
    src: "/photos/do/franklin-mountains-state-park.webp",
    alt: "A road running toward the Franklin Mountains under a blue sky",
    width: 1200,
    height: 715,
    author: "Larry D. Moore",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Franklin_mts_entrance.jpg",
  },
  'do/hueco-tanks': {
    src: "/photos/do/hueco-tanks.webp",
    alt: "A rain-filled rock basin below the boulders at Hueco Tanks",
    width: 1200,
    height: 801,
    author: "Carol M. Highsmith",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:One_of_the_large_%22tanks%22_in_Hueco_Tanks_State_Park_%26_Historic_Site_in_the_low_mountains_above_El_Paso,_Texas_LCCN2014630724.tif",
  },
  'do/scenic-drive-overlook': {
    src: "/photos/do/scenic-drive-overlook.webp",
    alt: "Downtown El Paso and the mountains seen from Scenic Drive",
    width: 1200,
    height: 665,
    author: "WmCheez",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_Cityscape_(cropped).jpg",
  },
  'do/transmountain-road': {
    src: "/photos/do/transmountain-road.webp",
    alt: "Transmountain Road curving between rocky mountain slopes",
    width: 1200,
    height: 843,
    author: "Dicklyon",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Transmountain_Road_cut.jpg",
  },
  'do/el-paso-mission-trail': {
    src: "/photos/do/el-paso-mission-trail.webp",
    alt: "The wooden pews and painted altar inside Ysleta Mission",
    width: 1200,
    height: 800,
    author: "Jose Lantigua",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_Mission_Trail_-_Ysleta_Mission.jpg",
  },
  'do/concordia-cemetery': {
    src: "/photos/do/concordia-cemetery.webp",
    alt: "Old graves among desert brush at Concordia Cemetery",
    width: 1200,
    height: 900,
    author: "Sue Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Concordia_cemetery_section_1.jpg",
  },
  'do/chamizal-national-memorial': {
    src: "/photos/do/chamizal-national-memorial.webp",
    alt: "The entrance sign at Chamizal National Memorial, framed by trees",
    width: 1200,
    height: 623,
    author: "NPS",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Chamizal_National_Memorial_entrance.jpg_(4c5453ac-b75b-458e-8d77-8885711119c1).jpg",
  },
  'do/magoffin-home': {
    src: "/photos/do/magoffin-home.webp",
    alt: "The adobe Magoffin Home behind its white fence and tall cypress trees",
    width: 1200,
    height: 724,
    author: "Larry D. Moore",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Magoffin_home_2009.jpg",
  },
  'do/el-paso-museum-of-art': {
    src: "/photos/do/el-paso-museum-of-art.webp",
    alt: "The entrance of the El Paso Museum of Art",
    width: 1200,
    height: 900,
    author: "Wmpearl",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_Museum_of_Art._El_Paso,_Texas.jpg",
  },
  'do/el-paso-museum-of-history': {
    src: "/photos/do/el-paso-museum-of-history.webp",
    alt: "The El Paso Museum of History building and its front lawn",
    width: 1200,
    height: 675,
    author: "Susan Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_Museum_of_History_2.jpg",
  },
  'do/national-border-patrol-museum': {
    src: "/photos/do/national-border-patrol-museum.webp",
    alt: "The front of the National Border Patrol Museum with its statue and sign",
    width: 1200,
    height: 900,
    author: "Susan Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Border_Patrol_Museum.jpg",
  },
  'do/plaza-theatre': {
    src: "/photos/do/plaza-theatre.webp",
    alt: "The Plaza Theatre's Spanish Colonial front and lit marquee",
    width: 928,
    height: 1200,
    author: "Carol M. Highsmith",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:The_Spanish_Colonial-style_Plaza_Theatre,_built_in_1927_as_a_movie_house._It_is_now_a_performing-arts_center_in_El_Paso,_Texas_LCCN2014630837.tif",
  },
  'do/san-jacinto-plaza': {
    src: "/photos/do/san-jacinto-plaza.webp",
    alt: "San Jacinto Plaza seen from above, with downtown buildings around it",
    width: 1200,
    height: 684,
    author: "Robert.B.Lyon",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:San_Jacinto_Plaza,_May_2018.jpg",
  },
  'do/el-paso-zoo': {
    src: "/photos/do/el-paso-zoo.webp",
    alt: "An orange and black troupial bird on the ground at the El Paso Zoo",
    width: 1200,
    height: 674,
    author: "Michael Lubinski",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Icterus_icterus_-El_Paso_Zoo-8a.jpg",
  },
  'do/rio-bosque-wetlands-park': {
    src: "/photos/do/rio-bosque-wetlands-park.webp",
    alt: "People walking a dirt trail through dry brush at Rio Bosque Wetlands Park",
    width: 1200,
    height: 527,
    author: "Megalibrarygirl",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rio_Bosque_Wetlands_park_15_DEC_2024_trail.jpg",
  },
  'do/utep-miners': {
    src: "/photos/do/utep-miners.webp",
    alt: "An aerial view of the Sun Bowl stadium on the UTEP campus",
    width: 1200,
    height: 797,
    author: "Sterling",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:UTEP_Sun_Bowl_Stadium_Aerial_View_Sept_6_2009.jpg",
  },
  'do/sunland-park-racetrack': {
    src: "/photos/do/sunland-park-racetrack.webp",
    alt: "A jockey and racehorse in the paddock at Sunland Park Racetrack",
    width: 1200,
    height: 900,
    author: "B575",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:SP_Racetrack_1.jpg",
  },
  'do/white-sands-national-park': {
    src: "/photos/do/white-sands-national-park.webp",
    alt: "A green shrub on a white gypsum dune at White Sands",
    width: 1200,
    height: 800,
    author: "dconvertini",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:White_Sands_National_Park,_New_Mexico,_USA10.jpg",
  },
  'do/mesilla-las-cruces': {
    src: "/photos/do/mesilla-las-cruces.webp",
    alt: "An adobe house with cypress trees on a street in Old Mesilla",
    width: 1200,
    height: 900,
    author: "Roger Pierson",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:NewMexico_090614_OldMesilla_RP_037.jpg",
  },
  'do/guadalupe-mountains': {
    src: "/photos/do/guadalupe-mountains.webp",
    alt: "Guadalupe Peak rising above the trail, with pines on the slope",
    width: 1200,
    height: 803,
    author: "Adavyd",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Guadalupe_Peak_from_the_trail_DSC_5510_ad.JPG",
  },
  'do/la-nube': {
    src: "/photos/do/la-nube.webp",
    alt: "The wavy white roofline of the La Nube building downtown",
    width: 1200,
    height: 900,
    author: "Ben Soyka",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:La_Nube_building.jpg",
  },
  'do/mexican-american-cultural-center': {
    src: "/photos/do/mexican-american-cultural-center.webp",
    alt: "The front of the El Paso Main Library, home of the Mexican American Cultural Center",
    width: 958,
    height: 539,
    author: "Susan Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Main_Library_El_Paso.jpg",
  },
  'neighborhoods/downtown': {
    src: "/photos/neighborhoods/downtown.webp",
    alt: "Downtown El Paso at dusk, with the Franklin Mountains behind it",
    width: 1200,
    height: 900,
    author: "Z3lvs",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Downtown_El_Paso_skyline_with_mountains_at_dusk,_Texas.jpg",
  },
  'neighborhoods/segundo-barrio': {
    src: "/photos/neighborhoods/segundo-barrio.webp",
    alt: "Shop signs and shoppers on a street in Segundo Barrio",
    width: 900,
    height: 1200,
    author: "Susan Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Shopping_in_El_Segundo_Barrio.jpg",
  },
  'neighborhoods/kern-place': {
    src: "/photos/neighborhoods/kern-place.webp",
    alt: "A quiet Kern Place street with homes and desert gardens",
    width: 1200,
    height: 900,
    author: "Susan Barnum",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kern_Place_home.jpg",
  },
  'neighborhoods/west-side-upper-valley': {
    src: "/photos/neighborhoods/west-side-upper-valley.webp",
    alt: "The Rio Grande and green brush in the Upper Valley, mountains in the distance",
    width: 1200,
    height: 900,
    author: "Dimples915",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rio_Grande_in_El_Paso%27s_upper_valley.jpg",
  },
  'neighborhoods/northeast': {
    src: "/photos/neighborhoods/northeast.webp",
    alt: "Yellow poppies blooming below the Franklin Mountains in Northeast El Paso",
    width: 1200,
    height: 900,
    author: "Megalibrarygirl",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Poppies_and_Franklin_Mountains_in_the_Northeast_El_Paso,_TX_March_2026_01.jpg",
  },
  'neighborhoods/lower-valley-mission-valley': {
    src: "/photos/neighborhoods/lower-valley-mission-valley.webp",
    alt: "The white front of Socorro Mission with its bell tower",
    width: 1200,
    height: 958,
    author: "Terrel A. Jackson",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:South_(front)_fa%C3%A7ade_-_Mision_Nuestra_Senora_del_Socorro,_Moon_Road_at_Farm_Road_258,_Socorro,_El_Paso_County,_TX.jpg",
  },
  'neighborhoods/across-the-line': {
    src: "/photos/neighborhoods/across-the-line.webp",
    alt: "Pews and stained glass inside the Ciudad Juárez cathedral",
    width: 1200,
    height: 900,
    author: "Wotancito",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Catedral_de_Ciudad_Ju%C3%A1rez_04.jpg",
  },
  'guides/first-48-hours-in-el-paso': {
    src: "/photos/guides/first-48-hours-in-el-paso.webp",
    alt: "Downtown El Paso from above, with the mountains behind it",
    width: 1200,
    height: 600,
    author: "Quintin Soloviev",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_skyline_(cropped).jpg",
  },
  'guides/mountain-day': {
    src: "/photos/guides/mountain-day.webp",
    alt: "Spring wildflowers and a desert tree in Franklin Mountains State Park",
    width: 1200,
    height: 684,
    author: "Pamkelso",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Desert_Blooming.jpg",
  },
  'guides/downtown-on-foot': {
    src: "/photos/guides/downtown-on-foot.webp",
    alt: "Crowds and trees in San Jacinto Plaza, surrounded by downtown towers",
    width: 1200,
    height: 800,
    author: "Visit El Paso",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_San_Jacinto_Plaza.jpg",
  },
  'guides/new-to-el-paso': {
    src: "/photos/guides/new-to-el-paso.webp",
    alt: "An aerial view of downtown El Paso on a clear day",
    width: 1200,
    height: 720,
    author: "Quintin Soloviev",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_skyline_2026.jpg",
  },
  'guides/getting-around-el-paso': {
    src: "/photos/guides/getting-around-el-paso.webp",
    alt: "A mint green El Paso streetcar on Santa Fe Street",
    width: 1200,
    height: 778,
    author: "Steve Morgan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_streetcar_1512_on_Santa_Fe_Street,_2025.jpg",
  },
  'guides/free-things-to-do-in-el-paso': {
    src: "/photos/guides/free-things-to-do-in-el-paso.webp",
    alt: "A yucca and a historical marker at the Scenic Drive overlook",
    width: 1200,
    height: 800,
    author: "Nick Amoscato",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Paso_Scenic_Drive_Overlook.jpg",
  },
  'guides/crossing-into-juarez': {
    src: "/photos/guides/crossing-into-juarez.webp",
    alt: "The Paso del Norte bridge and port of entry from above, with traffic lined up",
    width: 1200,
    height: 800,
    author: "U.S. Customs and Border Protection",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Paso_Del_Norte_POE_El_Paso_Texas_(27794618513).jpg",
  },
  'guides/parks-and-trails': {
    src: "/photos/guides/parks-and-trails.webp",
    alt: "A rocky canyon and cave along the Ron Coleman Trail in the Franklin Mountains",
    width: 1200,
    height: 900,
    author: "Larry D. Moore",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Franklin_mts_caves.jpg",
  },
  'guides/el-paso-with-kids': {
    src: "/photos/guides/el-paso-with-kids.webp",
    alt: "The La Nube discovery center building with its curved white roof",
    width: 1200,
    height: 900,
    author: "Ben Soyka",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:La_Nube_building.jpg",
  },
  'guides/moving-to-el-paso-fort-bliss': {
    src: "/photos/guides/moving-to-el-paso-fort-bliss.webp",
    alt: "The adobe walls of the Old Fort Bliss replica on post, with a tree and benches on the lawn in front",
    width: 1200,
    height: 626,
    author: "PsyDor",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Old_Fort_Bliss_replica.jpg",
  },
  'guides/moving-to-el-paso-for-utep': {
    src: "/photos/guides/moving-to-el-paso-for-utep.webp",
    alt: "A UTEP campus building with Bhutanese-style tile bands over the windows, and benches in a desert garden",
    width: 1200,
    height: 801,
    author: "Carol M. Highsmith",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Building_on_the_campus_of_the_University_of_Texas-El_Paso_LCCN2014631178.tif",
  },
};

Object.assign(PHOTOS, POST_PHOTOS);

// Guides added Dec 28, 2026 that lead with a photo already on the site.
PHOTOS['guides/hidden-gems-el-paso'] = PHOTOS['do/plaza-theatre'];
PHOTOS['guides/dog-friendly-el-paso'] = PHOTOS['do/chamizal-national-memorial'];
PHOTOS['guides/el-paso-airport-guide'] = PHOTOS['do/scenic-drive-overlook'];

export function getPhoto(key: string): Photo | undefined {
  return PHOTOS[key];
}

/** Wikimedia's standard thumbnail widths, so a smaller copy is already made and cached. */
const COMMONS_WIDTHS = [330, 500, 960, 1280];

/**
 * The photo's address at about `width` pixels wide, for cards and thumbnails.
 * Unsplash and Commons pictures are resized by their own image servers; the
 * site's own files are already 1200 wide and come back unchanged.
 */
export function photoAt(photo: Photo, width: number): string {
  if (photo.src.startsWith('https://images.unsplash.com/')) {
    const url = new URL(photo.src);
    url.searchParams.set('w', String(width));
    url.searchParams.set('h', String(Math.round((width * photo.height) / photo.width)));
    return url.toString();
  }
  if (photo.src.startsWith('https://upload.wikimedia.org/')) {
    const fit = COMMONS_WIDTHS.find((w) => w >= width && w <= photo.width) ?? photo.width;
    return photo.src.replace(/\/(lossy-page1-)?\d+px-/, (_m, lossy = '') => `/${lossy}${fit}px-`);
  }
  return photo.src;
}

/** The photo's address as a full URL, for social share cards. */
export function absolutePhotoUrl(photo: Photo, siteUrl: string): string {
  return photo.src.startsWith('/') ? `${siteUrl}${photo.src}` : photo.src;
}

/** The picture a page shows when someone shares its link: its own photo, or the site card without one. */
export function shareImage(photo: Photo | undefined, siteUrl: string) {
  if (!photo) return { url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' };
  return { url: absolutePhotoUrl(photo, siteUrl), width: photo.width, height: photo.height, alt: photo.alt };
}
