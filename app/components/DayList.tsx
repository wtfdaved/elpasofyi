import Link from 'next/link';
import { ChevronDown, ExternalLink } from 'lucide-react';
import AddToCalendar from './AddToCalendar';
import { inline } from './Prose';
import { asCalendarEvent, byDay, timeText, type Occurrence } from '../lib/dated';

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });

/** "Zin Valle Vineyards", or "Franklin’s Lounge, Sunland Park, NM" when it is out of town. The address is in the details. */
function shortPlace(e: Occurrence['event']): string | undefined {
  const name = e.place?.split(/[,:]/)[0];
  if (!name || !e.town) return name;
  return name.includes(e.town.locality) ? `${name}, ${e.town.region}` : `${name}, ${e.town.locality}, ${e.town.region}`;
}

/** One short row per event: when, what, where and the price. A tap opens the details, its page and Add to calendar. */
function Row({ o }: { o: Occurrence }) {
  const e = o.event;
  const free = e.price?.startsWith('Free') && !e.price.startsWith('Free with');
  const meta = [
    shortPlace(e),
    // "No price listed" goes in the details, to keep the row short.
    e.price && !e.price.startsWith('No price') ? (
      <span key="price" className={free ? 'font-bold text-teal' : 'font-semibold text-ink'}>
        {e.price}
      </span>
    ) : undefined,
    // "Sports" on a game and "Family" on a family event say nothing new.
    e.flag && e.flag !== e.kind ? e.flag : undefined,
  ].filter(Boolean);
  return (
    <li>
      <details className="group">
        <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_1.25rem] gap-x-3 px-4 py-3 hover:bg-sand-deep/40 sm:grid-cols-[9.5rem_minmax(0,1fr)_1.25rem] sm:gap-x-5 sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="text-sm font-bold leading-snug text-sun-deep sm:pt-0.5">{timeText(e) ?? 'Time not posted'}</span>
          <span className="col-start-1 min-w-0 sm:col-start-2 sm:row-start-1">
            <span className="block font-bold leading-snug text-ink">{e.name}</span>
            {meta.length > 0 && (
              <span className="mt-0.5 block text-sm leading-snug text-ink-soft">
                {meta.map((m, i) => (
                  <span key={i}>
                    {i > 0 && ' \u00b7 '}
                    {m}
                  </span>
                ))}
              </span>
            )}
          </span>
          <ChevronDown
            className="col-start-2 row-span-2 row-start-1 h-5 w-5 self-center text-ink-faint transition-transform group-open:rotate-180 sm:col-start-3 sm:row-span-1"
            aria-hidden
          />
        </summary>
        <div className="px-4 pb-4 text-sm leading-relaxed text-ink-soft sm:ml-[10.75rem] sm:px-5">
          {e.place && (
            <p>
              {e.placeHref ? (
                <Link href={e.placeHref} className="font-semibold text-ink underline decoration-sand-line underline-offset-4 hover:text-sun">
                  {e.place}
                </Link>
              ) : (
                e.place
              )}
            </p>
          )}
          {e.details && <p className="mt-1 max-w-prose">{inline(e.details, o.uid)}</p>}
          {e.price?.startsWith('No price') && <p className="mt-1">{e.price}.</p>}
          {e.link && (
            <a
              href={e.link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 font-bold text-sun hover:text-sun-deep"
            >
              {e.link.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          <AddToCalendar event={asCalendarEvent(o)} />
        </div>
      </details>
    </li>
  );
}

/** Dated events, one short table per day. `heading` is off when the page already says which day it is. */
export default function DayList({ items, heading = true }: { items: Occurrence[]; heading?: boolean }) {
  return (
    <div className="space-y-8">
      {byDay(items).map(({ day, items: list }) => (
        <div key={day}>
          {heading && (
            <h3 className="mb-3 flex flex-wrap items-baseline gap-x-2 text-xl">
              {fmt(day, { weekday: 'long' })}
              <span className="text-base font-semibold text-ink-faint">{fmt(day, { month: 'long', day: 'numeric' })}</span>
            </h3>
          )}
          <ul className="divide-y divide-sand-line overflow-hidden rounded-card border border-sand-line bg-white">
            {list.map((o) => (
              <Row key={o.uid} o={o} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
