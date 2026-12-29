import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, ExternalLink } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import ShareBar from '../components/ShareBar';
import WeekendDropSignup from '../components/WeekendDropSignup';
import { DATE_TEAM, SPORTS_CHECKED, TEAMS, upcomingHomeDates } from '../content/sports';
import GameDayAlertBox from '../components/GameDayAlertBox';
import { alertShowing, getVenue } from '../content/venues';
import { elPasoDay } from '../lib/weekend';
import { longDate } from '../lib/links';
import ByDay from '../components/ByDay';
import { groupDays, servedDays } from '../lib/day-variants';
import { homeDatesFor } from '../lib/day-pages';

export const metadata: Metadata = {
  title: 'El Paso Sports: Teams, Seasons and Home Games',
  description:
    'Every team that plays in El Paso — Chihuahuas baseball, Locomotive FC soccer, UTEP Miners football and basketball, Rhinos hockey, the Sun Bowl and Sunland Park racing — with seasons, venues and the next home dates.',
  alternates: { canonical: '/sports' },
};

const fmt = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export default function SportsPage() {
  const today = elPasoDay(new Date());
  // The home dates list is built for today and the next two El Paso days, and the
  // browser shows the one for the day it is when read. Game-day alerts hide themselves.
  const datesFor = homeDatesFor;
  const { byDay, keys } = groupDays(servedDays(today), (d) => JSON.stringify(datesFor(d)));

  return (
    <>
      <PageHero
        eyebrow="El Paso sports"
        title="Who plays in El Paso, and when they are home"
        dek="Triple-A baseball and pro soccer downtown, UTEP in the Mountain West, junior hockey, a bowl game on New Year's Eve and horse racing across the state line."
      />
      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Sports' }]} className="mb-6" />
        <ShareBar path="/sports" title="El Paso sports: teams, seasons and home games" />

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <h2 className="text-2xl">The teams</h2>
            <div className="mt-6 space-y-5">
              {TEAMS.map((t) => {
                const venue = t.venue ? getVenue(t.venue) : undefined;
                return (
                  <article key={t.id} id={t.id} className="card scroll-mt-24 p-6">
                    <p className="font-bold text-[0.7rem] uppercase tracking-[0.18em] text-sun">{t.sport}</p>
                    <h3 className="mt-1 font-heading text-xl text-ink">{t.name}</h3>
                    <p className="mt-1 text-sm text-ink-faint">{t.level}</p>
                    <dl className="mt-4 space-y-2 text-sm leading-relaxed">
                      <div>
                        <dt className="inline font-bold text-ink">Where: </dt>
                        <dd className="inline text-ink-soft">
                          {venue ? (
                            <Link href={`/venues/${venue.slug}`} className="text-sun underline underline-offset-4 hover:text-sun-deep">
                              {t.venueName}
                            </Link>
                          ) : (
                            t.venueName
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-ink">Season: </dt>
                        <dd className="inline text-ink-soft">{t.season}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-ink">Tickets: </dt>
                        <dd className="inline text-ink-soft">{t.ticketsLine}</dd>
                      </div>
                    </dl>
                    {alertShowing(t.alert, today) && <GameDayAlertBox alert={t.alert!} className="mt-4" />}
                    {t.notes.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                        {t.notes.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                      {(t.schedules ?? [{ label: 'Full schedule', url: t.scheduleUrl }]).map((sch) => (
                        <a
                          key={sch.url}
                          href={sch.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sun hover:text-sun-deep"
                        >
                          {sch.label} <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ))}
                      {t.ticketsUrl && (
                        <a
                          href={t.ticketsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sun hover:text-sun-deep"
                        >
                          Official tickets <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {venue && (
                        <Link href={`/venues/${venue.slug}`} className="text-ink hover:text-sun">
                          {t.venueLinkLabel ?? 'Bag rules and parking'} →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <footer className="mt-12 border-t border-sand-line pt-6">
              <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">Checked with each team {longDate(SPORTS_CHECKED)}</p>
              <h2 className="mt-5 font-heading text-lg">Sources</h2>
              <ul className="mt-3 space-y-2">
                {TEAMS.flatMap((t) => t.sources).map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-sun hover:text-sun-deep"
                    >
                      {s.label} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </footer>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg">
                <CalendarDays aria-hidden className="h-5 w-5 text-sun" /> Next home dates
              </h2>
              <p className="mt-1 text-xs text-ink-faint">From each team’s own schedule. Game times move for TV, so check before you go.</p>
              <ByDay
                buildDay={today}
                byDay={byDay}
                variants={Object.fromEntries(keys.map(({ key, day }) => [key, <HomeDates key={key} dates={datesFor(day)} />]))}
              />
            </div>
            <WeekendDropSignup className="mt-6" />
          </aside>
        </div>
      </div>
    </>
  );
}

function HomeDates({ dates }: { dates: ReturnType<typeof upcomingHomeDates> }) {
  return dates.length ? (
    <ul className="mt-4 divide-y divide-sand-line text-sm">
      {dates.map((d) => {
        const label = DATE_TEAM[d.team];
        return (
          <li key={`${d.team}-${d.date}`} className="py-2.5">
            <p className="font-bold text-ink">
              {fmt(d.date)}
              {d.end && d.end !== d.date ? ` and ${fmt(d.end)}` : ''}
            </p>
            <p className="text-ink-soft">
              <Link href={`/sports#${label.team}`} className="hover:text-sun">
                {label.label}
              </Link>{' '}
              · {d.opponent}
              {d.note ? <span className="text-ink-faint"> ({d.note})</span> : null}
            </p>
          </li>
        );
      })}
    </ul>
  ) : (
    <p className="mt-4 text-sm text-ink-soft">No home dates posted right now. Each team’s schedule is linked on its card.</p>
  );
}
