import { getGuide, type Guide, type GuideStop } from './guides';
import { THINGS, type DoCategory } from './things-to-do';

/**
 * Spanish versions of seven guides, at /es/guides/<slug>.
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
      { time: 'Sáb 8 p.m.', title: 'Cena en el downtown', detail: 'Café Central para manteles blancos en el downtown. Para masa de maíz criollo, reserva en Elemi, a unos 30 minutos en carro sobre Eastlake Blvd, en Horizon City.', href: '/eat/cafe-central' },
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
    checked: '2026-12-28',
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
      '- **La Ruta 50 de Sun Metro y la línea Montana de Brio** son las dos que la propia lista de rutas de Sun Metro pone bajo Airport Routes (rutas del aeropuerto). La Ruta 50 corre todos los días por la avenida Montana hasta el Five Points Transit Center, y la línea Montana de Brio, el sistema de autobuses rápidos, tiene una estación en el aeropuerto. Revisa las [rutas y horarios de Sun Metro](https://sunmetro.net/routes/routes) antes de subirte.',
      '- **La Ruta 33:** la página de transporte del aeropuerto todavía la menciona, pero la página de la Ruta 33 de Sun Metro la muestra entre Five Points y el campus Valle Verde de El Paso Community College, sin parada en el aeropuerto. Guíate por Sun Metro.',
      '- **Los taxis** tienen licencia de la ciudad y esperan afuera del área de equipaje a toda hora.',
      '## Brio: los autobuses rápidos',
      'Brio es la red de transporte rápido de Sun Metro. Tiene cuatro corredores, con el nombre de la calle que siguen: **Mesa**, la primera línea, abrió en 2014; **Dyer**, hacia el Northeast, y **Alameda**, hacia Mission Valley, abrieron en 2018; y **Montana**, hacia el East Side pasando por el aeropuerto, abrió en 2022 y sumó su estación del aeropuerto en 2023.',
      '## El tranvía',
      'El El Paso Streetcar recorre una ruta de 4.8 millas en dos circuitos por uptown y el downtown. Conecta UTEP, el estadio, hospitales, edificios de gobierno, barrios históricos y el puente internacional, y puedes transbordar a los autobuses de Sun Metro y a Brio. Revisa la [página del tranvía de Sun Metro](https://sunmetro.net/streetcar/streetcar-route) para el horario y las tarifas de hoy.',
      '## Cruzar caminando a Juárez',
      '- **Qué puente:** el Paso del Norte, al pie del downtown, es el que se cruza a pie: la [Ciudad de El Paso](https://www.elpasotexas.gov/international-bridges) (en inglés) dice que recibe peatones en los dos sentidos. Ysleta-Zaragoza, en el Lower Valley, y el Puente de las Américas, junto a la Paisano Drive, también tienen cruce peatonal, según [la hoja fronteriza de TxDOT](https://www.txdot.gov/content/dam/docs/division/tpp/international-trade/border-sheets-el-paso.pdf) (en inglés), y CBP muestra carriles peatonales de regreso a EE. UU. en los dos, pero ninguno queda cerca del downtown. Stanton-Lerdo no tiene carriles peatonales de regreso a EE. UU.',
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
    checked: '2026-12-28',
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
      '- **A pie:** el **Paso del Norte**, en el downtown, es el puente peatonal que más se usa, y la [Ciudad de El Paso](https://www.elpasotexas.gov/international-bridges) (en inglés) dice que recibe peatones en los dos sentidos. **Ysleta-Zaragoza** y el **Puente de las Américas** también tienen cruce peatonal, según [la hoja fronteriza de TxDOT](https://www.txdot.gov/content/dam/docs/division/tpp/international-trade/border-sheets-el-paso.pdf) (en inglés), y CBP muestra carriles peatonales de regreso a EE. UU. en los dos, pero quedan en carro desde el downtown. Stanton-Lerdo no tiene carriles peatonales de regreso a EE. UU.',
      '- **En carro:** el Stanton-Lerdo tiene carriles hacia el sur para carros y un carril SENTRI hacia el norte. El Ysleta-Zaragoza, en el Lower Valley, también es para vehículos y tiene carriles SENTRI y FAST de regreso.',
      '- **Tiempos de espera:** nuestra [página de tiempos de espera](/border-wait-times) (en inglés) muestra la espera actual de CBP para regresar a EE. UU. en cada puente de El Paso, en carro y a pie. La ciudad también enlaza cada puente con los tiempos de espera en vivo en [pdnuno.com](https://pdnuno.com/border-crossings/paso-del-norte). Revísalos antes de salir de tu casa, no al pie del puente.',
      '- **Oficina del E-Fast Pass:** la oficina del E-Fast Pass de la ciudad está en 791 S. Zaragoza Rd., abierta de lunes a viernes de 7:30 a.m. a 5 p.m. Cierra los días festivos de la ciudad, así que en Navidad y Año Nuevo revisa la [página del E-Fast Pass de la Ciudad](https://www.elpasotexas.gov/international-bridges/e-fast-pass/) para el horario de este año antes de ir.',
      '## De ida',
      '- **Lo que pide México:** los ciudadanos estadounidenses necesitan comprobar su ciudadanía, por ejemplo con pasaporte o tarjeta de pasaporte, para entrar a México por tierra.',
      '- **El permiso de entrada:** la [página del Departamento de Estado sobre México](https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Mexico.html) (en inglés) dice que quien viaja a México necesita el permiso de entrada FMM, pero no si se queda a menos de 12 millas (20 kilómetros) de la frontera con EE. UU. por 6 días o menos. La regla la pone el instituto de migración de México (INM), así que revísala antes de un viaje más largo.',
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
  fromEnglish('moving-to-el-paso-fort-bliss', {
    slug: 'mudarse-a-el-paso-por-fort-bliss',
    checked: '2026-12-26',
    title: 'Mudarse a El Paso por Fort Bliss: guía para recién llegados',
    dek: 'Cómo reportarte en la base, vivienda, ayuda con las escuelas, cómo entra tu familia por la puerta, y a dónde ir a comer y pasear cuando termines el papeleo.',
    length: 'Explicación',
    bestFor: 'Soldados, civiles del Ejército y familias con órdenes a Fort Bliss',
    season: 'Todo el año',
    intro: [
      'Tener órdenes a Fort Bliss es tener órdenes a El Paso, y aquí la base y la ciudad están más unidas que en casi cualquier otro lugar. La base principal está dentro de los límites de la ciudad, así que fuera de la base tienes una ciudad entera con una sierra en medio.',
      'Esta guía cubre las primeras semanas: dónde reportarte, quién ayuda con la vivienda y las escuelas, cómo entran tu familia y tus amigos a la base, qué pide Texas para tu carro y a dónde ir cuando ya estés instalado. Las reglas y las oficinas cambian, así que en vez de publicar horarios te mandamos a las páginas del Ejército.',
    ],
    stops: [],
    body: [
      '## Dónde está Fort Bliss',
      'Las instalaciones principales están dentro de El Paso, cerca del Aeropuerto Internacional de El Paso, y el resto de la base se extiende hacia el noreste por la U.S. 54 hasta Nuevo México. Con unas 1,700 millas cuadradas, Fort Bliss es la segunda instalación más grande del Ejército, después de White Sands Missile Range, que está al lado. Algo que sorprende a quien viene de otra parte de Texas: El Paso usa la hora de la montaña, una hora menos que Austin y Dallas.',
      '## Tus primeros días en la base',
      '- **Reportarte:** los soldados se reportan en el escritorio de guardia (staff duty) de la Reception Company, en el Edificio 909 de Pleasonton Road, a más tardar en la fecha de sus instrucciones de asignación. El escritorio atiende las 24 horas en el 915-569-5261. Cuenta con unos cinco días en Reception para los trámites de finanzas, médicos y dentales y la plática de bienvenida de la instalación.',
      '- **Desde el aeropuerto:** llama a ese mismo número desde el Aeropuerto Internacional de El Paso para que te recoja el personal de guardia de Reception, o toma un ride share y entrega el recibo con tu comprobante de viaje (travel voucher).',
      '- **Qué traer:** tus órdenes con todas las enmiendas, tu DA 31, tu CAC, tus expedientes de salud, dentales y de personal, y los recibos de gastos de viaje de más de $75. El Ejército recomienda traer copias extra de tus órdenes y del DA 31. La [página para recién llegados de Fort Bliss](https://home.army.mil/bliss/my-fort/newcomers) (en inglés) tiene la lista completa.',
      '- **Permisos:** Reception no aprueba permisos para buscar casa ni PTDY al llegar, así que pide que tu unidad de salida te los autorice antes de irte.',
      '- **Hospedaje temporal:** si te lo autorizan, reserva con IHG Army Hotels.',
      '- **Tu patrocinador (sponsor):** tu unidad te asigna uno, y los civiles del Ejército reciben uno de su organización. Búscalo con tiempo.',
      '## Vivienda dentro o fuera de la base',
      '- **La Oficina de Vivienda (Housing Office)** es tu primera parada para vivir en la base. El Ejército y Military OneSource la ubican en edificios distintos, así que llama al 915-568-2898 antes de ir.',
      '- **Fuera de la base:** el [Northeast](/neighborhoods/northeast) (en inglés) creció alrededor de la base y tiene colonias sencillas, accesibles y llenas de familias. El [East Side y el Far East](/neighborhoods/east-side) (en inglés) es donde vive la mayor parte de la ciudad hoy, con fraccionamientos nuevos y tiendas grandes. La [guía de barrios](/neighborhoods) (en inglés) cubre el resto.',
      '- **Servicios:** si rentas o compras fuera de la base, tus proveedores son El Paso Electric, El Paso Water y Texas Gas Service. [New to El Paso](/guides/new-to-el-paso) (en inglés) tiene los enlaces para contratar el servicio y ver qué día pasa la basura.',
      '## Ayuda para las familias',
      '- **Escuelas:** la School Liaison Office de Fort Bliss es el contacto principal para preescolar hasta el grado 12, incluido qué distrito escolar y qué escuela le tocan a cada dirección. Habla con ellos antes de firmar un contrato de renta si las escuelas te importan.',
      '- **Relocation Readiness:** Army Community Service ofrece apoyo con patrocinadores, recursos para recién llegados y un lending closet donde puedes pedir prestados artículos para la casa. Lo encuentras en la [página de Relocation Readiness de Fort Bliss MWR](https://bliss.armymwr.com/programs/relocation-readiness) (en inglés).',
      '- **Más apoyo:** la página para recién llegados también enlaza a Child and Youth Services, el Exceptional Family Member Program, Army Emergency Relief y los programas de finanzas, y a BOSS para soldados solteros.',
      '## Cómo entran tu familia y tus amigos',
      '- **Community Access Pass:** quien no tiene relación con Fort Bliss puede sacar un pase gratis que dura hasta un año y sirve para ceremonias, Freedom Crossing y las actividades de MWR. Se tramita en persona en un Visitor Control Center con una licencia o identificación estatal compatible con REAL ID, y hay que pasar una revisión de antecedentes penales. Es solo para ciudadanos estadounidenses, nacionales de EE. UU. y residentes permanentes legales.',
      '- **Dónde sacarlo:** el Buffalo Soldier Visitor Control Center, Edificio 5400, abre las 24 horas. El Chaffee Visitor Control Center abre solo entre semana.',
      '- **Invitados que tú patrocinas:** tus visitas pueden registrarse antes en línea en [pass.aie.army.mil](https://pass.aie.army.mil) o usar un kiosco en cualquiera de los dos centros. Quien tiene identificación del DoD también puede patrocinar un pase desde un correo .mil al menos 72 horas antes de la visita.',
      '- **Choferes de ride share y de entregas** necesitan licencia, comprobante de seguro y registro del vehículo, y pasar la revisión en la puerta.',
      '- **Todas las reglas juntas:** la [página de puertas de Fort Bliss](https://home.army.mil/bliss/my-fort/all-services/gate-information) (en inglés) tiene todas las puertas y todos los tipos de pase.',
      '## Tu carro y tu licencia en Texas',
      '- **Registro:** el Departamento de Vehículos Motorizados de Texas (TxDMV) dice que los miembros en servicio activo no tienen que registrar ni titular sus vehículos en Texas, y que quien está aquí asignado de forma temporal puede quedarse con el registro de su estado mientras lo mantenga al día. Si Texas se vuelve tu hogar permanente, sigue los pasos para nuevos residentes de [New to El Paso](/guides/new-to-el-paso) (en inglés). La [página militar de TxDMV](https://www.txdmv.gov/military) (en inglés) tiene los detalles.',
      '- **Licencia de manejo:** el DPS de Texas deja que los nuevos residentes manejen con una licencia vigente de otro estado hasta por 90 días. Los miembros en servicio activo, y quienes se dieron de baja en los últimos 90 días, que tienen una licencia vencida de otro estado podrían saltarse los exámenes escrito y de manejo con su identificación militar y una prueba de la regla de extensión militar de su estado.',
      '- **El camión:** Sun Metro da tarifa reducida a miembros en servicio activo, retirados y sus dependientes que muestren una identificación militar vigente. [Cómo moverse en El Paso](/es/guides/como-moverse-en-el-paso) explica Brio, el tranvía y el autobús del aeropuerto.',
      '## Y luego, a conocer',
      '- **Cerca de la base:** el [National Border Patrol Museum](/do/national-border-patrol-museum) está en el Northeast, y [Transmountain Road](/do/transmountain-road) y [Franklin Mountains State Park](/do/franklin-mountains-state-park) están en el extremo norte de la sierra.',
      '- **Para comer en el Northeast:** [Korea House](/eat/korea-house) y [Kalbi House](/eat/kalbi-house) para comida coreana, [Little Bavarian](/eat/little-bavarian) para salchichas y schnitzel, y [Grove Brunch Cafe](/eat/grove-brunch-cafe) para el brunch del fin de semana. La lista completa está en [Eat](/eat).',
      '- **Tu primer fin de semana:** [Tus primeras 48 horas](/es/guides/tus-primeras-48-horas-en-el-paso) también sirve para quien acaba de llegar a vivir, y [This Weekend](/this-weekend) (en inglés) tiene lo que pasa ahorita. [Cosas gratis que hacer](/es/guides/cosas-gratis-que-hacer-en-el-paso) ayuda a que los primeros fines de semana salgan baratos.',
    ],
  }),
  fromEnglish('moving-to-el-paso-for-utep', {
    slug: 'mudarse-a-el-paso-para-estudiar-en-utep',
    checked: '2026-12-26',
    title: 'Mudarse a El Paso para estudiar en UTEP: guía para estudiantes',
    dek: 'La orientación, dónde vivir, el estacionamiento y el shuttle gratis, cómo moverte barato por la ciudad, y a dónde ir a comer y pasear cerca del campus.',
    length: 'Explicación',
    bestFor: 'Estudiantes nuevos de UTEP, transferidos y las familias que les ayudan con la mudanza',
    season: 'Todo el año',
    intro: [
      'UTEP está al pie de las montañas Franklin, entre Kern Place y Sunset Heights, a unos minutos del downtown. El campus no se confunde con ningún otro: los edificios tienen un estilo inspirado en Bután, con paredes inclinadas y todo, alrededor de un estadio construido en la montaña.',
      'Esta guía cubre lo que hay que arreglar antes de la primera semana de clases y qué hacer cuando ya estés aquí. Las fechas límite, los precios y las reglas cambian, así que en vez de publicarlos te mandamos a las páginas de UTEP.',
    ],
    stops: [],
    body: [
      '## Primero, la orientación',
      'La New Student Orientation de UTEP es para estudiantes de licenciatura de primer ingreso y transferidos. Quienes entran en verano u otoño van los dos días, y quienes entran en primavera y los transferidos necesitan el Día 1. Te inscribes a una sesión por correo, y las fechas y los pasos están en la [página de la Office of New Student Orientation](https://www.utep.edu/orientation/) (en inglés). Los estudiantes de posgrado, los que estudian totalmente en línea y los que regresan no la necesitan.',
      '## Dónde vivir',
      '- **En el campus:** UTEP Housing and Residence Life maneja las residencias y es el lugar para empezar si quieres vivir en el campus.',
      '- **Fuera del campus:** el consejo de la misma UTEP es buscar un lugar sobre una ruta de camión, visitar la propiedad y la calle a distintas horas del día y de la noche, leer el contrato completo y preguntar qué servicios y qué estacionamiento incluye. También recomienda un seguro para inquilinos. Su [página de vivienda fuera del campus](https://www.utep.edu/student-affairs/housing/off-campus-housing.html) (en inglés) tiene la lista.',
      '- **Cerca del campus:** [Kern Place](/neighborhoods/kern-place) (en inglés) tiene casas de los años 20 y una franja de bares y patios que se recorre a pie en la Cincinnati Avenue. [Sunset Heights](/neighborhoods/sunset-heights) (en inglés) tiene casas victorianas y Craftsman antiguas a una caminata de UTEP y del downtown.',
      '- **Los servicios:** [New to El Paso](/guides/new-to-el-paso) (en inglés) tiene los enlaces de El Paso Electric, El Paso Water y Texas Gas Service.',
      '## Cómo llegar a clases',
      '- **Estacionamiento:** los permisos se venden todo el año en el [UTEP Parking Portal](https://parking.utep.edu/permits), que muestra lo que queda disponible. El Student Carpool Program deja que varios estudiantes compartan un permiso.',
      '- **Miner Metro:** el shuttle gratis del campus. Puedes ver los camiones en vivo y las rutas en el [Miner Metro tracker](https://utep.passiogo.com).',
      '- **Sun Metro:** el camión de la ciudad tiene tarifa de estudiante. Los estudiantes mayores de 18 muestran una credencial de estudiante vigente.',
      '- **El tranvía:** el El Paso Streetcar corre entre UTEP y el downtown, pasando por el estadio de béisbol y el puente internacional. [Cómo moverse en El Paso](/es/guides/como-moverse-en-el-paso) lo explica, junto con Brio y el autobús del aeropuerto.',
      '## Unas cosas que aquí son distintas',
      '- **La hora:** El Paso usa la hora de la montaña, una hora menos que casi todo Texas, así que las 9 a.m. aquí son las 10 a.m. en Dallas, Houston y Austin.',
      '- **El sol:** El Paso es seco y soleado casi todo el año. [El clima y cuándo visitar El Paso](/es/guides/clima-y-cuando-visitar-el-paso) explica el calor del verano y los vientos de primavera.',
      '- **La frontera:** Juárez está del otro lado del río, frente al downtown. Lee [cómo cruzar a Juárez a pie](/es/guides/cruzar-a-juarez-a-pie) antes de ir, incluida la alerta actual del Departamento de Estado.',
      '## Para comer cerca del campus',
      '- **Ramen:** [Kaedama](/eat/kaedama) en Boston Ave, con refill de fideos gratis. Cuenta con esperar.',
      '- **Tarde en la noche:** [NYC Famous Deli](/eat/nyc-famous-deli) en Mesa sirve chopped cheese y cordero con arroz hasta mucho después de la medianoche.',
      '- **Thai:** [Tara Thai Cuisine](/eat/tara-thai), también en Mesa junto al campus.',
      '- **Café para estudiar:** [Kinley’s House Coffee & Tea](/eat/kinleys-house-coffee) en Kern Place y [Savage Goods](/eat/savage-goods) en Sunset Heights.',
      '- **Cuando viene la familia:** [Crave Kitchen & Bar](/eat/crave-kitchen-and-bar) en Kern Place. Todo lo demás está en [Eat](/eat).',
      '## Qué hacer',
      '- **En el campus:** el [Centennial Museum](/do/centennial-museum), el museo más antiguo de El Paso, tiene jardines desérticos afuera, y el fútbol americano de los [UTEP Miners](/do/utep-miners) se juega en el Sun Bowl.',
      '- **En la montaña:** [Franklin Mountains State Park](/do/franklin-mountains-state-park) y la vista de [Scenic Drive](/do/scenic-drive-overlook) quedan a un rato en carro del campus.',
      '- **Con presupuesto de estudiante:** [Cosas gratis que hacer](/es/guides/cosas-gratis-que-hacer-en-el-paso) tiene todo lo que no cuesta nada, y [This Weekend](/this-weekend) (en inglés) tiene lo que pasa ahorita.',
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
