import Link from 'next/link';
import { ArrowRight, Mail, Search } from 'lucide-react';
import PlanForm from './components/PlanForm';
import BrowseGrid, { type BrowseItem } from './components/BrowseGrid';
import MapView from './components/MapView';
import HappeningNext, { countdown } from './components/HappeningNext';
import NewsCard from './components/NewsCard';
import NewsTabs from './components/NewsTabs';
import RightNow from './components/RightNow';
import ChangeLog from './components/ChangeLog';
import NewsletterForm from './components/NewsletterForm';
import SaveButton from './components/SaveButton';
import PhotoCredits from './components/PhotoCredits';
import BookStay, { AFFILIATE_NOTE } from './components/BookStay';
import { CANON, PLACES } from './content/places';
import { DO_CANON, THINGS } from './content/things-to-do';
import { GUIDES } from './content/guides';
import { STAYS } from './content/stays';
import { NEWS, formatDate } from './content/news';
import { upcomingEvents } from './content/events';
import { upcomingPicks } from './lib/dated';
import { elPasoDay } from './lib/weekend';
import { postPhotoKey } from './lib/newsphoto';
import { getPhoto, photoAt } from './content/photos';
import { SITE } from './content/site';
import { allMapPins, mapCounts } from './lib/mappins';

// Regenerate hourly so the "coming up" list does not go stale.
export const revalidate = 3600;

const HERO = 'do/scenic-drive-overlook';
const TILES: { label: string; href: string; photo: string; line: string }[] = [
  { label: 'Eat & Drink', href: '/eat', photo: 'neighborhoods/segundo-barrio', line: '' },
  { label: 'Things to Do', href: '/do', photo: 'do/hueco-tanks', line: '' },
  { label: 'Day Trips', href: '/guides/day-trips-from-el-paso', photo: 'do/white-sands-national-park', line: 'White Sands, Mesilla, Guadalupe' },
  { label: 'Where to Stay', href: '/stay', photo: 'stay/hotel-paso-del-norte', line: 'Downtown hotels worth booking' },
  { label: 'Neighborhoods', href: '/neighborhoods', photo: 'neighborhoods/kern-place', line: 'Block by block' },
  { label: 'The Map', href: '/map', photo: 'do/transmountain-road', line: 'Mapped places, plus directions' },
  { label: 'Border Wait Times', href: '/border-wait-times', photo: 'guides/crossing-into-juarez', line: 'Live, from CBP' },
  { label: 'All Guides', href: '/guides', photo: 'guides/getting-around-el-paso', line: '' },
];

const READY_DAYS = ['first-48-hours-in-el-paso', 'mountain-day', 'downtown-on-foot', 'el-paso-with-kids'];

export default function HomePage() {
  const hero = getPhoto(HERO)!;
  const days = READY_DAYS.map((slug) => GUIDES.find((g) => g.slug === slug)!).filter(Boolean);

  const things: BrowseItem[] = [...DO_CANON, ...THINGS.filter((t) => !t.canon)]
    .filter((t) => getPhoto(`do/${t.slug}`))
    .map((t) => ({
      id: `do/${t.slug}`,
      name: t.name,
      href: `/do/${t.slug}`,
      line: `${t.kind} · ${t.zone}`,
      group: 'do',
      free: Boolean(t.cost?.startsWith('Free')),
      downtown: t.zone === 'Downtown',
      photo: getPhoto(`do/${t.slug}`)!.src,
    }));
  const places: BrowseItem[] = [...CANON, ...PLACES.filter((p) => !p.canon)].map((p) => ({
    id: `eat/${p.slug}`,
    name: p.name,
    href: `/eat/${p.slug}`,
    line: `${p.kind} · ${p.price}`,
    group: 'eat',
    free: false,
    downtown: p.zone === 'Downtown',
  }));
  // Mix the two so "Everything" opens on both, photos first.
  const browse: BrowseItem[] = [];
  for (let i = 0; i < Math.max(things.length, places.length); i++) {
    if (things[i]) browse.push(things[i]);
    if (i % 2 === 1 && places[(i - 1) / 2]) browse.push(places[(i - 1) / 2]);
  }
  places.forEach((p) => !browse.includes(p) && browse.push(p));

  const lead = NEWS[0];
  const latest = NEWS.slice(1, 6);
  // Yearly events and the bigger dated ones, soonest first. What starts today can lead; a season already running can't.
  const upcoming = [...upcomingEvents(), ...upcomingPicks(elPasoDay(new Date()))].sort((a, b) => a.daysAway - b.daysAway);
  const nextUp = upcoming.find((e) => e.daysAway >= 0) ?? upcoming[0];
  const tiles = TILES.map((t) => ({
    ...t,
    line:
      t.href === '/eat'
        ? `${PLACES.length} places, checked by us`
        : t.href === '/do'
          ? `${THINGS.length} things, from hikes to museums`
          : t.href === '/guides'
            ? `${GUIDES.length} itineraries and how-tos`
            : t.href === '/map'
              ? `${mapCounts().mapped} places mapped, plus directions`
              : t.line,
  }));
  const photoKeys = [
    HERO,
    ...[lead, ...latest].map(postPhotoKey),
    ...tiles.map((t) => t.photo),
    ...days.map((g) => `guides/${g.slug}`),
    ...things.slice(0, 12).map((t) => t.id),
  ];

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate overflow-hidden bg-dusk">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero.src} alt={hero.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/35 to-black/80" />
        <div className="container-custom flex min-h-[36rem] flex-col justify-end pb-8 pt-20 sm:min-h-[40rem] lg:min-h-[44rem]">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/85">
            El Paso, Texas · Updated {formatDate(lead.updated ?? lead.date)}
          </p>
          <h1 className="mt-3 max-w-3xl text-5xl leading-[0.98] text-white sm:text-6xl lg:text-7xl">
            El Paso, right now.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/90 sm:text-xl">
            Where to eat, what to do and what is on this week. An independent guide we check by hand.
          </p>

          <form action="/search" role="search" className="relative mt-7 max-w-xl">
            <label htmlFor="home-q" className="sr-only">
              Search elpaso.fyi
            </label>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input
              id="home-q"
              name="q"
              type="search"
              placeholder="Search tacos, hikes, the Sun Bowl..."
              className="h-14 w-full rounded-2xl border-0 bg-white pl-14 pr-28 text-base text-ink shadow-lift placeholder:text-ink-faint"
            />
            <button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-sun px-4 text-sm font-bold text-white hover:bg-sun-deep">
              Search
            </button>
          </form>

          <nav aria-label="Jump to" className="no-scrollbar -mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex gap-2 pb-1">
              {[
                { label: 'This weekend', href: '/this-weekend', hot: true },
                { label: 'Eat & drink', href: '/eat' },
                { label: 'Things to do', href: '/do' },
                { label: 'Where to stay', href: '/stay' },
                { label: 'Plan a trip', href: '#plan' },
                { label: 'News', href: '/news' },
                { label: "Readers' Choice", href: '/vote' },
              ].map((c) => (
                <li key={c.label} className="shrink-0">
                  <Link
                    href={c.href}
                    className={`inline-flex min-h-[40px] items-center rounded-full px-4 text-sm font-bold backdrop-blur transition-colors ${
                      c.hot ? 'bg-gold text-ink hover:bg-white' : 'bg-white/15 text-white ring-1 ring-white/30 hover:bg-white/25'
                    }`}
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8">
            <RightNow
              next={
                nextUp
                  ? {
                      name: nextUp.event.name,
                      when: countdown(nextUp.daysAway, nextUp.happeningNow),
                      href: '/this-weekend',
                    }
                  : undefined
              }
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- latest stories */}
      <section className="container-custom py-14 sm:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Fresh this week</p>
            <h2 className="mt-2 text-3xl sm:text-4xl">The latest from El Paso</h2>
          </div>
          <Link href="/news" className="inline-flex items-center gap-1.5 text-sm font-bold text-teal hover:text-teal-deep">
            All {NEWS.length} stories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <NewsTabs className="mb-8" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <NewsCard post={lead} size="lead" />
          </div>
          <ul className="space-y-5 lg:col-span-5">
            {latest.map((post) => (
              <li key={post.slug} className="border-b border-sand-line pb-5 last:border-0">
                <NewsCard post={post} size="row" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------ on the calendar */}
      <section className="bg-teal-deep py-14 text-white sm:py-16">
        <div className="container-custom">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">On the calendar</p>
              <h2 className="mt-2 text-3xl text-white sm:text-4xl">Coming up in El Paso</h2>
              <p className="mt-2 text-white/75">Dates we confirmed with the organizer. Add any of them to your calendar.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/this-weekend" className="btn-base rounded-xl bg-gold text-ink hover:bg-white">
                This weekend <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/events" className="btn-ghost-dark rounded-xl">
                Full calendar
              </Link>
            </div>
          </div>
          <HappeningNext events={upcoming} limit={3} tone="dark" columns="sm:grid-cols-2 lg:grid-cols-3" />
          <p className="mt-6 text-sm text-white/70">
            Running something?{' '}
            <Link href="/submit" className="font-semibold text-white underline underline-offset-4">
              Send us your event
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------- explore */}
      <section className="container-custom py-14 sm:py-16">
        <p className="eyebrow">Explore</p>
        <h2 className="mt-2 text-3xl sm:text-4xl">Find your way around</h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {tiles.map((t) => {
            const p = getPhoto(t.photo);
            return (
              <li key={t.href}>
                <Link href={t.href} className="group relative block aspect-[4/5] overflow-hidden rounded-xl2 bg-dusk sm:aspect-[4/3]">
                  {p && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.src}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <span className="block text-lg font-extrabold leading-tight text-white sm:text-xl">{t.label}</span>
                    {t.line && <span className="mt-1 block text-xs text-white/80 sm:text-sm">{t.line}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------------- plan */}
      <section id="plan" className="scroll-mt-20 border-y border-sand-line bg-sand-deep py-14 sm:py-16">
        <div className="container-custom grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow">Trip planner</p>
            <h2 className="mt-2 text-3xl sm:text-4xl">Your El Paso trip, planned in a minute</h2>
            <p className="mt-3 max-w-lg text-lg text-ink-soft">
              Tell us how long and who is coming. We build the days from {PLACES.length + THINGS.length} places we
              checked ourselves, and you can save any of them to your trip.
            </p>
          </div>
          <PlanForm className="lg:col-span-6" />
        </div>
      </section>

      {/* ----------------------------------------------- ready-made days */}
      <section className="container-custom py-16">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-3xl sm:text-4xl">Start with a ready-made day</h2>
            <p className="mt-2 text-ink-soft">Routes we would hand a friend, stop by stop.</p>
          </div>
          <Link href="/guides" className="text-sm font-bold text-teal hover:text-teal-deep">
            All {GUIDES.length} guides
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {days.map((g) => {
            const p = getPhoto(`guides/${g.slug}`);
            return (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="group block overflow-hidden rounded-xl2 border border-sand-line bg-white">
                  {p && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoAt(p, 640)} alt="" loading="lazy" className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  )}
                  <span className="block p-4">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-sun">{g.length}</span>
                    <span className="mt-1 block text-lg font-extrabold leading-snug text-ink group-hover:text-teal">{g.title}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{g.dek}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------- the canon */}
      <section className="container-custom grid gap-10 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">The taco test</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">The meals that explain El Paso</h2>
          <p className="mt-3 text-ink-soft">
            If you only get a handful of meals here, spend them on these.
          </p>
          <Link href="/guides/tex-mex-crawl" className="btn-primary mt-6">
            Do them all in one day <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ol className="lg:col-span-7">
          {CANON.slice(0, 6).map((p, i) => (
            <li key={p.slug} className="flex items-center gap-4 border-t border-sand-line py-4 last:border-b">
              <span className="w-8 text-2xl font-extrabold text-sun">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <Link href={`/eat/${p.slug}`} className="text-lg font-bold hover:text-teal">
                  {p.name}
                </Link>
                <span className="block text-sm text-ink-faint">
                  {p.kind} · {p.area} · {p.price}
                </span>
              </span>
              <SaveButton id={`eat/${p.slug}`} name={p.name} compact />
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------ stay */}
      <section className="bg-dusk py-16 text-white">
        <div className="container-custom">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="text-3xl text-white sm:text-4xl">Where to stay</h2>
              <p className="mt-2 text-white/80">Stay downtown and you can walk to museums, the ballpark and dinner.</p>
            </div>
            <Link href="/stay" className="text-sm font-bold text-white underline underline-offset-4 hover:text-teal-soft">
              All places to stay
            </Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {STAYS.slice(0, 3).map((s) => (
              <li key={s.slug} className="flex flex-col rounded-xl2 bg-white/10 p-6">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/75">
                  {s.kind} · {s.price}
                </span>
                <span className="mt-2 text-xl font-extrabold">{s.name}</span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-white/80">{s.blurb}</span>
                <span className="mt-5 flex flex-wrap gap-2">
                  <BookStay stay={s} campaign="home" className="bg-white !text-ink hover:!bg-teal-soft" />
                  <Link href={`/stay#${s.slug}`} className="btn-base rounded-xl border border-white/40 text-white hover:bg-white/10">
                    Read more
                  </Link>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-white/70">{AFFILIATE_NOTE}</p>
        </div>
      </section>

      {/* ------------------------------------------------- browse + map */}
      <section className="border-y border-sand-line bg-white py-16">
        <div className="container-custom">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="text-3xl sm:text-4xl">Browse and save</h2>
              <p className="mt-2 text-ink-soft">Tap the heart to keep a place in your trip. No account needed.</p>
            </div>
            <Link href="/map" className="text-sm font-bold text-teal hover:text-teal-deep">
              Open the full map
            </Link>
          </div>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BrowseGrid items={browse} />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/do" className="btn-secondary">All {THINGS.length} things to do</Link>
                <Link href="/eat" className="btn-secondary">All {PLACES.length} places to eat</Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <MapView pins={allMapPins()} heightClass="h-[24rem] lg:h-[40rem]" showLegend={false} />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- openings + tips */}
      <section className="container-custom grid gap-10 py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-2xl sm:text-3xl">Openings and closings</h2>
            <Link href="/news" className="text-sm font-bold text-teal hover:text-teal-deep">
              Everything that changed
            </Link>
          </div>
          <ChangeLog limit={4} />
        </div>
        <aside className="lg:col-span-5">
          <div className="rounded-xl2 bg-dusk p-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">Tips welcome</p>
            <h2 className="mt-2 text-2xl text-white">Know something we should list?</h2>
            <p className="mt-2 text-white/80">
              An event, a new place, a closing or a correction. We check every tip before it goes up, and listings are free.
            </p>
            <Link href="/submit" className="btn-base mt-5 rounded-xl bg-white text-ink hover:bg-teal-soft">
              Send us a tip <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </section>

      {/* ------------------------------------------------------ newsletter */}
      <section id="newsletter" className="container-custom scroll-mt-24 pb-16">
        <div className="grid gap-6 rounded-xl2 bg-teal-soft p-8 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-teal">
              <Mail className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-[0.16em]">The Weekend Drop</span>
            </p>
            <h2 className="mt-3 text-3xl">El Paso weekend picks, coming soon.</h2>
            <p className="mt-2 text-ink-soft">Where to eat, what is open and what is happening, in one free email. Join the list and get the first one.</p>
          </div>
          <div>
            <NewsletterForm />
            <p className="mt-4 text-xs text-ink-faint">
              Got a correction or a place we are missing?{' '}
              <a href={`mailto:${SITE.email}`} className="text-teal underline underline-offset-4">
                {SITE.email}
              </a>
            </p>
          </div>
        </div>
        <PhotoCredits keys={photoKeys} className="mt-8" />
      </section>
    </>
  );
}
