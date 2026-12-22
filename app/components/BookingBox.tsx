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

const URLS = { tours: viatorToursUrl, cars: stay22CarsUrl, hotels: stay22CityUrl };

/** A small booking card for tours, rental cars or hotels, through our Viator (tours) and Stay22 (cars, hotels) links, with the commission note. */
export default function BookingBox({
  kind,
  campaign,
  className = '',
  title: titleOverride,
  body: bodyOverride,
}: {
  kind: 'tours' | 'cars' | 'hotels';
  campaign: string;
  className?: string;
  title?: string;
  body?: string;
}) {
  const href = URLS[kind](campaign);
  if (!href) return null;
  const { Icon, cta, opens } = COPY[kind];
  const title = titleOverride ?? COPY[kind].title;
  const body = bodyOverride ?? COPY[kind].body;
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
      <p className="mt-3 text-xs text-ink-faint">Opens {opens}. We may earn a commission at no cost to you.</p>
    </div>
  );
}
