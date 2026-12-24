import { BedDouble, Car, ExternalLink, Ticket } from 'lucide-react';
import { stay22CarsUrl, stay22CityUrl, viatorToursUrl } from '../lib/links';

const COPY = {
  tours: {
    Icon: Ticket,
    title: 'Tours and experiences in El Paso',
    body: 'Ghost tours, walking tours and day trips you can book ahead.',
    cta: 'See tours and prices',
    opens: 'Viator',
  },
  cars: {
    Icon: Car,
    title: 'Renting a car?',
    body: 'El Paso is a driving city. Compare rental cars for pickup at El Paso International Airport.',
    cta: 'Compare rental cars',
    opens: 'Booking.com',
  },
  hotels: {
    Icon: BedDouble,
    title: 'Need a place to stay?',
    body: 'Compare hotels in El Paso for your dates.',
    cta: 'Compare hotels and prices',
    opens: 'Booking.com',
  },
} as const;

/** Spanish copy, for the Spanish guides under /es. */
const COPY_ES: Record<keyof typeof COPY, { title: string; body: string; cta: string }> = {
  tours: {
    title: 'Tours y experiencias en El Paso',
    body: 'Tours a pie, tours de fantasmas y excursiones que puedes reservar con tiempo.',
    cta: 'Ver tours y precios',
  },
  cars: {
    title: '¿Vas a rentar carro?',
    body: 'El Paso es una ciudad para manejar. Compara carros de renta para recoger en el Aeropuerto Internacional de El Paso.',
    cta: 'Comparar carros de renta',
  },
  hotels: {
    title: '¿Necesitas dónde quedarte?',
    body: 'Compara hoteles en El Paso para tus fechas.',
    cta: 'Comparar hoteles y precios',
  },
};

const URLS = { tours: viatorToursUrl, cars: stay22CarsUrl, hotels: stay22CityUrl };

/** A small booking card for tours, rental cars or hotels, through our Viator (tours) and Stay22 (cars, hotels) links, with the commission note. */
export default function BookingBox({
  kind,
  campaign,
  className = '',
  title: titleOverride,
  body: bodyOverride,
  lang = 'en',
}: {
  kind: 'tours' | 'cars' | 'hotels';
  campaign: string;
  className?: string;
  title?: string;
  body?: string;
  lang?: 'en' | 'es';
}) {
  const href = URLS[kind](campaign);
  if (!href) return null;
  const { Icon, opens } = COPY[kind];
  const copy = lang === 'es' ? COPY_ES[kind] : COPY[kind];
  const title = titleOverride ?? copy.title;
  const body = bodyOverride ?? copy.body;
  const cta = copy.cta;
  const note =
    lang === 'es'
      ? `Abre ${opens}. Podemos ganar una comisión, sin costo para ti.`
      : `Opens ${opens}. We may earn a commission at no cost to you.`;
  return (
    <div className={`rounded-xl2 border border-sand-line bg-teal-soft p-6 ${className}`}>
      <p className="flex items-center gap-2 font-extrabold text-ink">
        <Icon className="h-5 w-5 text-teal" /> {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="btn-base mt-4 rounded-xl bg-teal text-white hover:bg-teal-deep"
      >
        {cta} <ExternalLink className="h-4 w-4" />
      </a>
      <p className="mt-3 text-xs text-ink-faint">{note}</p>
    </div>
  );
}
