import { Car, ExternalLink, Ticket } from 'lucide-react';
import { stay22CarsUrl, stay22ToursUrl } from '../lib/links';

const COPY = {
  tours: {
    Icon: Ticket,
    title: 'Tours and experiences in El Paso',
    body: 'Ghost tours, walking tours and day trips you can book ahead.',
    cta: 'See tours and prices',
  },
  cars: {
    Icon: Car,
    title: 'Renting a car?',
    body: 'El Paso is a driving city. Compare rental cars for pickup at El Paso International Airport.',
    cta: 'Compare rental cars',
  },
} as const;

/** A small booking card for tours or rental cars, through our Stay22 links, with the commission note. */
export default function BookingBox({
  kind,
  campaign,
  className = '',
}: {
  kind: 'tours' | 'cars';
  campaign: string;
  className?: string;
}) {
  const href = kind === 'tours' ? stay22ToursUrl(campaign) : stay22CarsUrl(campaign);
  if (!href) return null;
  const { Icon, title, body, cta } = COPY[kind];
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
      <p className="mt-3 text-xs text-ink-faint">Opens Booking.com. We may earn a commission at no cost to you.</p>
    </div>
  );
}
