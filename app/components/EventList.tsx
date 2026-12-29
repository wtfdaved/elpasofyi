'use client';

import { useState } from 'react';
import { useElPasoDay } from '../lib/useElPasoDay';
import { CalendarDays, ChevronDown, Clock, ExternalLink, MapPin, Ticket } from 'lucide-react';
import type { PostEvent } from '../content/news';
import { inline } from './Prose';
import StayNearLink from './StayNearLink';
import { HOTEL_LINK_NOTE, hotelsNearPlace } from '../lib/event-stays';

const RUNS = 'all-week';

type Group = { id: string; title: string; subtitle: string; short: string; last: string; events: PostEvent[] };

const utc = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });

/** Runs (exhibits, displays) first, then one group per day in date order. */
export function groupEvents(events: PostEvent[]): Group[] {
  const runs = events.filter((e) => e.until);
  const byDay = new Map<string, PostEvent[]>();
  for (const e of events.filter((x) => !x.until)) byDay.set(e.day, [...(byDay.get(e.day) ?? []), e]);

  const groups: Group[] = [];
  if (runs.length) {
    groups.push({
      id: RUNS,
      title: 'All week',
      subtitle: 'Exhibits and displays you can catch any day',
      short: 'All week',
      last: runs.map((e) => e.until as string).sort().at(-1) as string,
      events: runs,
    });
  }
  for (const day of [...byDay.keys()].sort()) {
    groups.push({
      id: `day-${day}`,
      title: fmt(day, { weekday: 'long' }),
      subtitle: fmt(day, { month: 'long', day: 'numeric', year: 'numeric' }),
      short: fmt(day, { weekday: 'short', month: 'short', day: 'numeric' }),
      last: day,
      events: byDay.get(day) as PostEvent[],
    });
  }
  return groups;
}

function EventCard({ e, campaign }: { e: PostEvent; campaign: string }) {
  const meta = [
    e.when || e.time ? { icon: Clock, text: [e.when, e.time].filter(Boolean).join(', ') } : null,
    e.place ? { icon: MapPin, text: e.place, href: e.placeHref } : null,
    e.price ? { icon: Ticket, text: e.price } : null,
  ].filter(Boolean) as { icon: typeof Clock; text: string; href?: string }[];

  return (
    <li className="card flex flex-col p-5">
      {e.flag && <span className="chip chip-active mb-3 self-start">{e.flag}</span>}
      <h3 className="text-lg font-bold leading-snug text-ink">
        {e.link ? (
          <a href={e.link.url} target="_blank" rel="noopener noreferrer" className="hover:text-sun">
            {e.name}
          </a>
        ) : (
          e.name
        )}
      </h3>
      {meta.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
          {meta.map(({ icon: Icon, text, href }) => (
            <li key={text} className="flex items-start gap-2">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-sun" aria-hidden />
              {href ? (
                <a href={href} className="font-semibold text-ink underline decoration-sand-line underline-offset-4 hover:text-sun">
                  {text}
                </a>
              ) : (
                <span className={Icon === Ticket ? 'font-semibold text-ink' : undefined}>{text}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {e.details && <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{inline(e.details, e.name)}</p>}
      {e.more && e.more.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-l-2 border-sand-line pl-3 text-sm leading-relaxed text-ink-soft">
          {e.more.map((line, i) => (
            <li key={i}>{inline(line, `${e.name}-${i}`)}</li>
          ))}
        </ul>
      )}
      {e.link && (
        <a
          href={e.link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 self-start pt-1 text-sm font-bold text-sun hover:text-sun-deep"
        >
          {e.link.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      )}
      {(() => {
        const href = hotelsNearPlace(e.placeHref, campaign);
        return href ? <StayNearLink href={href} label="Hotels nearby" className="mt-3 self-start" /> : null;
      })()}
    </li>
  );
}

/**
 * A weekend or "things to do" post as day-by-day cards. Every day starts open,
 * so the page reads right without JavaScript; once it loads, days that have
 * passed in El Paso fold up behind a "Show" button.
 */
export default function EventList({ events, slug }: { events: PostEvent[]; slug?: string }) {
  const groups = groupEvents(events);
  // Per-post campaign so Stay22 shows which post a booking came from (older posts' clicks stay under event_post_card).
  const campaign = slug ? `news_${slug.replace(/-/g, '_')}_event_card` : 'event_post_card';
  const hasHotelLinks = events.some((e) => hotelsNearPlace(e.placeHref, campaign));
  const today = useElPasoDay();
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  const passed = (g: Group) => today !== null && g.last < today;
  const showNav = groups.length > 2;

  return (
    <div className="max-w-4xl">
      {hasHotelLinks && <p className="mb-4 text-xs text-ink-faint">{HOTEL_LINK_NOTE}</p>}
      {showNav && (
        <nav aria-label="Jump to a day" className="mb-8 rounded-card border border-sand-line bg-sand-deep/60 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
            <CalendarDays className="h-4 w-4" aria-hidden /> Jump to a day
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {groups.map((g) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  onClick={() => setOpened((o) => ({ ...o, [g.id]: true }))}
                  className={`pill min-h-[40px] text-sm ${passed(g) ? 'text-ink-faint line-through decoration-ink-faint/50' : ''}`}
                >
                  {g.short}
                  <span className="text-xs font-medium text-ink-faint">{g.events.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="space-y-10">
        {groups.map((g) => {
          const folded = passed(g) && !opened[g.id];
          return (
            <section key={g.id} id={g.id} className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-2">
                <h2 className="text-2xl leading-tight sm:text-3xl">
                  {g.title}
                  <span className="ml-2 text-base font-semibold text-ink-faint sm:text-lg">{g.subtitle}</span>
                </h2>
                <span className="text-xs font-bold uppercase tracking-widest text-ink-faint">
                  {passed(g) ? 'Already happened' : `${g.events.length} ${g.events.length === 1 ? 'pick' : 'picks'}`}
                </span>
              </div>
              {folded ? (
                <button
                  type="button"
                  onClick={() => setOpened((o) => ({ ...o, [g.id]: true }))}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
                >
                  Show {g.events.length === 1 ? 'it' : `all ${g.events.length}`} <ChevronDown className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {g.events
                    .filter((e) => !(e.until && today && e.until < today && !passed(g)))
                    .map((e) => (
                      <EventCard key={`${e.day}-${e.name}`} e={e} campaign={campaign} />
                    ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
