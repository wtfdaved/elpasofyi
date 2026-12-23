import { ExternalLink, Map as MapIcon } from 'lucide-react';
import { SITE } from '../content/site';

const MAP_ID = SITE.stay22.mapId;

/** Stay22's map page for our account, the same page the frame shows. */
export const STAY22_MAP_URL = MAP_ID ? `https://www.stay22.com/embed/${MAP_ID}` : '';

/**
 * The live price map from our Stay22 account: every hotel and rental in El Paso
 * with prices for the reader's dates. Bookings from it are credited to our
 * Stay22 account, like the rest of our Stay22 links.
 */
export default function Stay22Map({ id = 'live-map', className = '' }: { id?: string; className?: string }) {
  if (!STAY22_MAP_URL) return null;
  return (
    <section id={id} className={`scroll-mt-32 ${className}`} aria-labelledby={`${id}-h`}>
      <p className="eyebrow flex items-center gap-2">
        <MapIcon aria-hidden className="h-4 w-4" /> Live prices
      </p>
      <h2 id={`${id}-h`} className="mt-2 text-2xl sm:text-3xl">
        Every place to stay in El Paso, on one map
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">
        Pick your dates and how many are coming, and the map shows what is open and what it costs, from hotels to whole
        houses. Tap a price to see the place.
      </p>
      <p className="mt-2 max-w-prose text-xs leading-relaxed text-ink-faint">
        The map comes from Stay22 and its prices from Booking.com, Vrbo and others. If you book through it, we may earn a
        commission at no cost to you.
      </p>
      <div className="mt-5 overflow-hidden rounded-xl2 border border-sand-line bg-sand-deep">
        <iframe
          src={STAY22_MAP_URL}
          title="Live map of places to stay in El Paso, with prices"
          loading="lazy"
          className="block h-[520px] w-full sm:h-[640px]"
        />
      </div>
      <a
        href={STAY22_MAP_URL}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-teal"
      >
        Open the map full screen <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </section>
  );
}
