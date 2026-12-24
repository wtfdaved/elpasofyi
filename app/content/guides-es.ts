import { getGuide, type Guide, type GuideStop } from './guides';
import { THINGS, type DoCategory } from './things-to-do';

/**
 * Spanish versions of five guides, at /es/guides/<slug>.
 *
 * Each one is written in natural border Spanish, not word for word, with the same
 * facts and links as its English guide. The English guide keeps the facts:
 * `sources`, `kind`, `tags` and `duration` are read from it, so when you re-check
 * or change a fact there, change the Spanish text here the same day.
 *
 * `checked` is the Spanish guide's own: the date its text was last written or
 * reviewed against those facts. Set it when you update the Spanish text.
 *
 * Links to pages that only exist in English stay as they are. Where a Spanish
 * version exists, link to it instead.
 */

export interface GuideEs extends Guide {
  /** The English guide's slug: /guides/<enSlug>. */
  enSlug: string;
}

const DO_LABELS_ES: Record<DoCategory, string> = {
  outdoors: 'Al aire libre',
  history: 'Historia y herencia',
  museums: 'Museos',
  downtown: 'Downtown y arte',
  sports: 'Deportes',
  daytrip: 'Paseos de un día',
};

/** Spanish area and blurb for each free place on /do, keyed by its slug. */
const FREE_ES: Record<string, { area: string; detail: string }> = {
  'scenic-drive-overlook': {
    area: 'Rim Road / Murchison Park',
    detail: 'La vista de la montaña en cinco minutos: te estacionas, caminas al barandal y ves El Paso y Juárez como una sola ciudad.',
  },
  'transmountain-road': {
    area: 'Entre el West Side y el Northeast',
    detail: 'Una carretera que sube y cruza las Franklin. Probablemente el trayecto diario más espectacular de Texas.',
  },
  'el-paso-mission-trail': {
    area: 'Lower Valley: Ysleta, Socorro, San Elizario',
    detail: 'Tres siglos de culto continuo a lo largo del valle: la Misión de Ysleta, la Misión de Socorro y la Capilla de San Elizario.',
  },
  'concordia-cemetery': {
    area: 'Central, junto a la I-10',
    detail: 'Un enorme panteón de la frontera, con secciones para trabajadores chinos del ferrocarril, Buffalo Soldiers y jesuitas, y la tumba del pistolero John Wesley Hardin.',
  },
  'chamizal-national-memorial': {
    area: 'Central, junto a la frontera',
    detail: 'Un parque nacional que recuerda cómo Estados Unidos y México resolvieron en paz una disputa fronteriza de un siglo.',
  },
  'el-paso-museum-of-art': {
    area: 'Downtown, Arts Festival Plaza',
    detail: 'Una colección seria, con arte europeo, estadounidense, colonial mexicano y contemporáneo de la frontera, y entrada general gratis.',
  },
  'el-paso-museum-of-history': {
    area: 'Downtown',
    detail: 'La historia de la ciudad, más el Digital Wall: un archivo interactivo de fotos de El Paso que puedes abrir y mover con las manos.',
  },
  'centennial-museum': {
    area: 'Campus de UTEP, University Ave',
    detail: 'El museo más antiguo de El Paso, en el campus de UTEP, sobre la historia natural y cultural del desierto chihuahuense, con jardines desérticos afuera.',
  },
  'el-paso-museum-of-archaeology': {
    area: 'Northeast, en Transmountain Road',
    detail: 'Un museo de la ciudad sobre la arqueología de la región, en Transmountain Road, con senderos en el terreno natural que lo rodea.',
  },
  'el-paso-holocaust-museum': {
    area: 'Downtown',
    detail: 'Un museo pequeño y cuidado, fundado por un sobreviviente que se estableció en El Paso.',
  },
  'national-border-patrol-museum': {
    area: 'Northeast, cerca de las Franklin',
    detail: 'Vehículos, aeronaves y objetos que cuentan la historia de la Patrulla Fronteriza, en el único museo de su tipo.',
  },
  'san-jacinto-plaza': {
    area: 'Downtown',
    detail: 'El corazón del downtown, con la escultura de lagartos de fibra de vidrio de Luis Jiménez en lugar de los lagartos de verdad que vivieron aquí hasta 1965.',
  },
  'downtown-art-district': {
    area: 'Downtown, Union Plaza, Segundo Barrio',
    detail: 'Galerías, estudios y murales al aire libre que van de Union Plaza al Segundo Barrio y hasta los pasos a desnivel de Lincoln Park.',
  },
  'rio-bosque-wetlands-park': {
    area: 'Lower Valley, cerca del río',
    detail: 'Un tramo restaurado del bosque del Río Grande, a cargo de UTEP, y el mejor lugar del condado para ver aves cuando hay agua.',
  },
  'mexican-american-cultural-center': {
    area: 'Downtown, en la Biblioteca Principal',
    detail: 'Un centro cultural de tres pisos y 15 millones de dólares dentro de la Biblioteca Principal en Cleveland Square, abierto en marzo de 2025 después de años de presión de la comunidad.',
  },
  'mckelligon-canyon': {
    area: 'Central, en las montañas Franklin',
    detail: 'Un cañón en las Franklin con un camino hasta el fondo, áreas de picnic, inicios de sendero y un anfiteatro de piedra donde se presenta ¡Viva! El Paso cada verano.',
  },
  'lincoln-park': {
    area: 'Central, bajo el Spaghetti Bowl',
    detail: 'Decenas de murales chicanos pintados en las columnas de concreto donde se cruzan la I-10 y la US-54, una de las colecciones de arte público chicano más importantes del suroeste.',
  },
};

/** The same places as the English free list, in the same order. A place added in English without a translation shows its English text. */
const FREE_STOPS_ES: GuideStop[] = THINGS.filter((t) => t.cost?.startsWith('Free')).map((t) => {
  const es = FREE_ES[t.slug];
  return {
    time: `${DO_LABELS_ES[t.category]} · ${es?.area ?? t.area}`,
    title: t.name,
    detail: es?.detail ?? t.blurb,
    href: `/do/${t.slug}`,
  };
});

/** Facts that live on the English guide: kind, tags, duration and sources. The checked date is the Spanish guide's own. */
function fromEnglish(enSlug: string, es: Omit<GuideEs, 'enSlug' | 'kind' | 'tags' | 'duration' | 'sources'>): GuideEs {
  const en = getGuide(enSlug);
  if (!en) throw new Error(`Spanish guide ${es.slug} points to a missing English guide: ${enSlug}`);
  return {
    ...es,
    enSlug,
    tags: en.tags,
    ...(en.kind ? { kind: en.kind } : {}),
    ...(en.duration ? { duration: en.duration } : {}),
    ...(en.sources ? { sources: en.sources } : {}),
  };
}

export const GUIDES_ES: GuideEs[] = [
  fromEnglish('first-48-hours-in-el-paso', {
    slug: 'tus-primeras-48-horas-en-el-paso',
    title: 'Tus primeras 48 horas en El Paso',
    dek: 'Un fin de semana sin manejar de más: la montaña, las misiones, el downtown y el Tex-Mex que empezó todo.',
    length: '2 días',
    bestFor: 'Quienes visitan por primera vez y quienes acaban de llegar a vivir',
    season: 'Mejor de octubre a abril',
    intro: [
      'El Paso es largo. La ciudad se extiende unas 25 millas al pie de las montañas Franklin, así que con el plan equivocado te pasas el día en el carro. Este plan va por zonas: la montaña y el West Side el primer día, el downtown y el valle el segundo.',
      'Renta un carro. Este fin de semana no funciona sin uno.',
    ],
    stops: [
      { time: 'Sáb 7:30 a.m.', title: 'Desayuno en Mesa', detail: 'Machaca o un burrito de desayuno antes de que empiece el calor.', href: '/eat/lucys-cafe' },
      { time: 'Sáb 8:30 a.m.', title: 'Franklin Mountains State Park', detail: 'La unidad Tom Mays, por Transmountain. Dos horas en los senderos mientras el aire sigue fresco.', href: '/do/franklin-mountains-state-park' },
      { time: 'Sáb 12:30 p.m.', title: 'Comida en L&J Cafe', detail: 'Enchiladas de queso con chile colorado en el famoso “Old Place by the Graveyard”. Después, camina por el Concordia Cemetery de al lado.', href: '/eat/l-and-j-cafe' },
      { time: 'Sáb 3 p.m.', title: 'El Paso Museum of Art', detail: 'Gratis, fresco y en el downtown. Luego un café y una vuelta por San Jacinto Plaza.', href: '/do/el-paso-museum-of-art' },
      { time: 'Sáb 6 p.m.', title: 'Scenic Drive al atardecer', detail: 'Estaciónate en Murchison y mira cómo El Paso y Juárez se iluminan como una sola ciudad.', href: '/do/scenic-drive-overlook' },
      { time: 'Sáb 8 p.m.', title: 'Cena en el downtown', detail: 'Elemi si consigues mesa, o Café Central si quieres manteles blancos.', href: '/eat' },
      { time: 'Dom 9 a.m.', title: 'Pan dulce en el Segundo Barrio', detail: 'Charola, pinzas y una caminata entre murales de regreso al carro.', href: '/eat/bowie-bakery' },
      { time: 'Dom 11 a.m.', title: 'El Mission Trail', detail: 'Ysleta, Socorro y San Elizario. Tres siglos en unas tres horas, más la plaza de San Eli.', href: '/do/el-paso-mission-trail' },
      { time: 'Dom 4 p.m.', title: 'Cattleman’s, o un patio', detail: 'Maneja al este hasta el rancho por un steak y la puesta de sol, o quédate en la ciudad y agarra el patio de Ardovino’s.', href: '/eat/cattlemans-steakhouse' },
    ],
    swaps: [
      'En temporada de béisbol: cambia la cena del sábado por un juego de los Chihuahuas en el downtown y come antes en Union Plaza.',
      'Si hace mucho calor: voltea el sábado, con los museos en la tarde y la montaña al atardecer en lugar del amanecer.',
      'Si tienes un día más: White Sands queda a 90 minutos y vale el día completo. [Paseos de un día desde El Paso](/guides/day-trips-from-el-paso) (en inglés) lo tiene, junto con otros cuatro.',
    ],
  }),
  fromEnglish('getting-around-el-paso', {
    slug: 'como-moverse-en-el-paso',
    checked: '2026-12-23',
    title: 'Cómo moverse en El Paso: aeropuerto, Brio, tranvía, tren y el puente',
    dek: 'Casi todo El Paso está hecho para el carro. Esto es lo que funciona si no traes uno, desde el autobús del aeropuerto hasta cruzar caminando a Juárez.',
    length: 'Explicación',
    bestFor: 'Visitantes sin carro, nuevos residentes y quien llega en avión',
    season: 'Todo el año',
    intro: [
      'El Paso se extiende unas 25 millas a lo largo de las montañas Franklin, y la mayoría de nuestras guías dan por hecho que traes carro. Pero el downtown, UTEP, el aeropuerto y las avenidas principales tienen transporte público, y el puente a Juárez queda a una caminata del downtown.',
      'Las tarifas y los horarios cambian, así que en vez de publicarlos te mandamos a las agencias. Revisa el sitio de Sun Metro antes de subirte.',
    ],
    stops: [],
    body: [
      '## Desde el aeropuerto',
      '- **La Ruta 33 de Sun Metro** corre todos los días entre el Aeropuerto Internacional de El Paso y el Five Points Transit Center, con paradas que incluyen Loretto Academy y Bassett Place. No corre los días festivos de la ciudad.',
      '- **La línea Montana de Brio**, el sistema de autobuses rápidos, tiene una estación en el aeropuerto.',
      '- **Los taxis** tienen licencia de la ciudad y esperan afuera del área de equipaje a toda hora.',
      '## Brio: los autobuses rápidos',
      'Brio es la red de transporte rápido de Sun Metro. Tiene cuatro corredores, con el nombre de la calle que siguen: **Mesa**, la primera línea, abrió en 2014; **Dyer**, hacia el Northeast, y **Alameda**, hacia Mission Valley, abrieron en 2018; y **Montana**, hacia el East Side pasando por el aeropuerto, abrió en 2022.',
      '## El tranvía',
      'El El Paso Streetcar recorre una ruta de 4.8 millas en dos circuitos por uptown y el downtown. Conecta UTEP, el estadio, hospitales, edificios de gobierno, barrios históricos y el puente internacional, y puedes transbordar a los autobuses de Sun Metro y a Brio. Revisa la [página del tranvía de Sun Metro](https://sunmetro.net/streetcar/streetcar-route) para el horario y las tarifas de hoy.',
      '## Cruzar caminando a Juárez',
      '- **Qué puente:** de los tres puentes que maneja la Ciudad de El Paso, solo el Paso del Norte, al pie del downtown, está abierto a peatones, en los dos sentidos. Stanton-Lerdo e Ysleta-Zaragoza son para vehículos.',
      '- **Tiempos de espera:** nuestra [página de tiempos de espera](/border-wait-times) (en inglés) muestra la espera actual de CBP para regresar a Estados Unidos en cada puente de El Paso. La ciudad también enlaza cada puente con los tiempos de espera en vivo en [pdnuno.com](https://pdnuno.com/border-crossings/paso-del-norte).',
      '- **De regreso:** la Oficina de Aduanas y Protección Fronteriza de EE. UU. (CBP) acepta, de adultos con ciudadanía estadounidense en los cruces terrestres, un pasaporte de EE. UU., una tarjeta de pasaporte, una licencia de manejo mejorada (enhanced driver license) o una tarjeta de viajero confiable como SENTRI. Los menores de 16 años con ciudadanía estadounidense pueden mostrar su acta de nacimiento, original o copia.',
      '- **Antes de ir:** la [alerta de viaje a México](https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html) del Departamento de Estado pone al estado de Chihuahua, donde está Juárez, en el Nivel 3, “reconsidere viajar”, y pide a los ciudadanos estadounidenses respetar los mismos límites que tienen sus propios empleados sobre a qué partes de Juárez pueden ir. Léela antes de cruzar.',
      '## En tren',
      'Amtrak para en Union Depot, 700 San Francisco St., en la orilla oeste del downtown. El Sunset Limited, entre Nueva Orleans y Los Ángeles, y el Texas Eagle paran tres veces por semana en cada sentido, así que revisa el horario en [amtrak.com](https://www.amtrak.com/sunsetlimited) antes de hacer planes.',
      '## Si vas a manejar',
      'La I-10 recorre la ciudad de punta a punta. [Transmountain Road](/do/transmountain-road) cruza las montañas Franklin entre el West Side y el Northeast, y vale la pena manejarla una vez nomás por la vista.',
    ],
  }),
  fromEnglish('free-things-to-do-in-el-paso', {
    slug: 'cosas-gratis-que-hacer-en-el-paso',
    checked: '2026-12-23',
    title: 'Cosas gratis que hacer en El Paso',
    dek: 'Museos, un memorial nacional, las misiones, murales, miradores y cañones, todos sin costo de entrada.',
    length: `${FREE_STOPS_ES.length} lugares`,
    bestFor: 'Quien cuida el presupuesto, familias y nuevos residentes',
    season: 'Todo el año; los lugares al aire libre son mejores de octubre a abril',
    intro: [
      'Una buena parte de El Paso no cuesta nada. Los museos de arte e historia de la ciudad en el downtown tienen entrada general gratis, el Chamizal National Memorial no cobra entrada, y las mejores vistas de la ciudad se ven desde una calle pública.',
      'Algunas exhibiciones especiales cobran aunque la entrada general sea gratis, y el estacionamiento no siempre es gratis. Revisa la página de cada lugar antes de ir.',
    ],
    stops: FREE_STOPS_ES,
  }),
  fromEnglish('crossing-into-juarez', {
    slug: 'cruzar-a-juarez-a-pie',
    checked: '2026-12-23',
    title: 'Cruzar a Juárez a pie: qué llevar y qué saber',
    dek: 'Qué puente cruzar caminando, qué te pide México al entrar, qué te piden los oficiales de EE. UU. al regresar y qué no puedes traer de vuelta.',
    length: 'Explicación',
    bestFor: 'Visitantes y nuevos residentes que cruzan por primera vez',
    season: 'Todo el año',
    intro: [
      'El Paso y Ciudad Juárez crecieron como una sola ciudad partida por un río, y mucha gente de El Paso cruza para ver a la familia, ir al dentista o salir a cenar. Si es tu primera vez, la caminata es sencilla. Donde la gente se atora es en los papeles y en las reglas de lo que puedes traer de regreso.',
    ],
    stops: [],
    body: [
      '## Primero, lee la alerta de viaje',
      'La [alerta de viaje a México](https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/mexico-travel-advisory.html) del Departamento de Estado de EE. UU., publicada por última vez el 29 de mayo de 2026, pone al estado de Chihuahua, donde está Juárez, en el Nivel 3: “reconsidere viajar” por terrorismo, delincuencia y secuestro. Los empleados del gobierno de EE. UU. solo pueden ir a ciertas zonas de Juárez cerca de la frontera, y el Departamento de Estado recomienda firmemente a los demás ciudadanos estadounidenses seguir los mismos límites. Léela antes de ir, porque cambia.',
      '## Qué puente',
      '- **A pie:** de los tres puentes que maneja la Ciudad de El Paso, solo el **Paso del Norte**, en el downtown, está abierto a peatones, en los dos sentidos.',
      '- **En carro:** el Stanton-Lerdo tiene carriles hacia el sur para carros y un carril SENTRI hacia el norte. El Ysleta-Zaragoza, en el Lower Valley, también es para vehículos y tiene carriles SENTRI y FAST de regreso.',
      '- **Tiempos de espera:** nuestra [página de tiempos de espera](/border-wait-times) (en inglés) muestra la espera actual de CBP para regresar a EE. UU. en cada puente de El Paso, en carro y a pie. La ciudad también enlaza cada puente con los tiempos de espera en vivo en [pdnuno.com](https://pdnuno.com/border-crossings/paso-del-norte). Revísalos antes de salir de tu casa, no al pie del puente.',
      '- **Oficina del E-Fast Pass:** la oficina del E-Fast Pass de la ciudad está en 791 S. Zaragoza Rd., abierta de lunes a viernes de 7:30 a.m. a 5 p.m. Cierra los días festivos de la ciudad, así que en Navidad y Año Nuevo revisa la [página del E-Fast Pass de la Ciudad](https://www.elpasotexas.gov/international-bridges/e-fast-pass/) para el horario de este año antes de ir.',
      '## De ida',
      '- **Lo que pide México:** los ciudadanos estadounidenses necesitan comprobar su ciudadanía, por ejemplo con pasaporte o tarjeta de pasaporte, para entrar a México por tierra.',
      '- **El permiso de entrada:** México pide a los viajeros el permiso de entrada FMM, pero no lo necesitas si te quedas a menos de 12 millas (20 kilómetros) de la frontera con EE. UU. por 6 días o menos.',
      '- **Si vas más adentro en carro:** los carros con placas de EE. UU. necesitan un permiso de importación temporal de vehículos de Banjercito para salir de la zona fronteriza.',
      '## De regreso',
      '- **Documentos:** CBP acepta, de adultos con ciudadanía estadounidense en los cruces terrestres, un pasaporte de EE. UU., una tarjeta de pasaporte, una licencia de manejo mejorada o una tarjeta de viajero confiable como SENTRI. Los menores de 16 años con ciudadanía estadounidense pueden mostrar su acta de nacimiento, original o copia.',
      '- **Ready Lanes:** si tienes una tarjeta con chip, como la tarjeta de pasaporte, la licencia de manejo mejorada o SENTRI, CBP tiene Ready Lanes para peatones y también para carros. Todas las personas de 16 años o más de tu grupo necesitan una tarjeta válida para usarlos.',
      '## Lo que no puedes traer de regreso',
      '- **Declara toda la comida y las plantas.** La regla de CBP es declarar todo producto agrícola. Lo prohibido que no declares se decomisa, y te pueden multar.',
      '- **La fruta es el problema más común.** La fruta de hueso, las manzanas, los mangos, las naranjas, las guayabas, el zapote, la chirimoya y las limas dulces de México necesitan permiso. En sus avisos de temporada navideña, CBP menciona en especial la caña, las guayabas y las manzanas que van en el ponche.',
      '- **La carne también.** Muchas carnes frescas, secas y algunas enlatadas están prohibidas, incluso los productos que solo la llevan como ingrediente.',
      '## Antes de ir',
      'Combina la caminata con una mañana en el downtown: [El downtown a pie](/guides/downtown-on-foot) (en inglés) termina a unas cuadras del puente, y el [Chamizal National Memorial](/do/chamizal-national-memorial) cuenta cómo se trazó este tramo de la frontera.',
    ],
  }),
  fromEnglish('weather-and-when-to-visit', {
    slug: 'clima-y-cuando-visitar-el-paso',
    checked: '2026-12-23',
    title: 'El clima de El Paso mes por mes, y la mejor época para visitar',
    dek: 'Inviernos templados y secos, principios de verano calurosos, un monzón que trae casi toda la lluvia del año y una primavera con viento. Así suele ser cada mes.',
    length: 'Explicación',
    bestFor: 'Visitantes que eligen fechas y nuevos residentes que se preparan para su primer verano',
    season: 'Todo el año',
    intro: [
      'El Paso es desierto alto. En un año normal llueven menos de 9 pulgadas. Las cifras de abajo son los promedios normales de 1991 a 2020 del Servicio Meteorológico Nacional (NWS) para la ciudad.',
    ],
    stops: [],
    body: [
      '## Mes por mes',
      '- **Enero:** máximas de unos 59°F, mínimas de unos 35°F.',
      '- **Febrero:** máximas de unos 64°F, mínimas de unos 39°F.',
      '- **Marzo:** máximas de unos 72°F, mínimas de unos 46°F.',
      '- **Abril:** máximas de unos 80°F, mínimas de unos 53°F.',
      '- **Mayo:** máximas de unos 89°F, mínimas de unos 62°F.',
      '- **Junio:** máximas de unos 97°F, mínimas de unos 71°F. Suele ser el mes más caluroso.',
      '- **Julio:** máximas de unos 96°F, mínimas de unos 73°F.',
      '- **Agosto:** máximas de unos 94°F, mínimas de unos 72°F. Suele ser el mes más lluvioso.',
      '- **Septiembre:** máximas de unos 88°F, mínimas de unos 65°F.',
      '- **Octubre:** máximas de unos 79°F, mínimas de unos 54°F.',
      '- **Noviembre:** máximas de unos 67°F, mínimas de unos 42°F.',
      '- **Diciembre:** máximas de unos 58°F, mínimas de unos 34°F.',
      '## La temporada de monzón',
      'El Servicio Meteorológico Nacional en El Paso cuenta la temporada de monzón del 15 de junio al 30 de septiembre. Julio, agosto y septiembre son los tres meses más lluviosos, con un promedio de alrededor de pulgada y media de lluvia cada uno. Las tormentas eléctricas son más fuertes en julio y agosto, así que empieza temprano tus caminatas en la montaña.',
      '## Viento y polvo en primavera',
      'La primavera trae vientos fuertes y tolvaneras. Los consejos del Departamento de Bomberos de El Paso: amarra o mete los muebles del patio, los botes de basura y los adornos; baja la velocidad y deja más espacio en la carretera cuando el polvo no deja ver; aléjate de los cables de luz caídos y llama al 911.',
      '## Nieve',
      'En El Paso caen en promedio menos de 3 pulgadas de nieve al año, toda entre noviembre y febrero.',
      '## Entonces, ¿cuándo venir?',
      'De octubre a abril es la respuesta fácil para estar al aire libre, y la mayoría de nuestros itinerarios están hechos para esos meses. [Un día en la montaña](/guides/mountain-day) y [la guía de parques y senderos](/guides/parks-and-trails) (las dos en inglés) dan por hecho mañanas frescas. En junio, julio y agosto, haz lo de afuera al amanecer y pasa la tarde bajo techo: los [museos gratis del downtown](/es/guides/cosas-gratis-que-hacer-en-el-paso) tienen aire acondicionado.',
    ],
  }),
];

export function getGuideEs(slug: string): GuideEs | undefined {
  return GUIDES_ES.find((g) => g.slug === slug);
}

/** The Spanish slug for an English guide, if it has a Spanish version. */
export function esSlugFor(enSlug: string): string | undefined {
  return GUIDES_ES.find((g) => g.enSlug === enSlug)?.slug;
}
