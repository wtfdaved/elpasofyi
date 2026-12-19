import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';
import PlanForm from './components/PlanForm';
import BrowseGrid, { type BrowseItem } from './components/BrowseGrid';
import MapView from './components/MapView';
import HappeningNext from './components/HappeningNext';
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
import { getPhoto } from './content/photos';
import { SITE } from './content/site';
import { allMapPins } from './lib/mappins';

// Regenerate hourly so the "coming up" list does not go stale.
export const revalidate = 3600;

const HERO = 'do/scenic-drive-overlook';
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
  const rest = NEWS.slice(1, 4);
  const photoKeys = [HERO, ...days.map((g) => `guides/${g.slug}`), ...things.slice(0, 12).map((t) => t.id)];

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="container-custom grid gap-6 pb-10 pt-6 lg:grid-cols-12">
        <div className="relative min-h-[26rem] overflow-hidden rounded-xl2 lg:col-span-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero.src} alt={hero.alt} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/85">El Paso, Texas</p>
            <h1 className="mt-2 text-4xl leading-[1.02] text-white sm:text-5xl lg:text-6xl">
              Your El Paso trip,
              <br />
              planned in a minute.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/90">
              Tell us how long and who is coming. We build the days from {PLACES.length + THINGS.length} places we
              checked ourselves.
            </p>
          </div>
        </div>
        <PlanForm className="lg:col-span-5" />
      </section>

      {/* ------------------------------------------------------ coming up */}
      <section className="border-y border-sand-line bg-white py-10">
        <div className="container-custom">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl">Coming up in El Paso</h2>
            <Link href="/events" className="text-sm font-bold text-teal hover:text-teal-deep">
              Full calendar
            </Link>
          </div>
          <HappeningNext limit={2} />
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
                    <img src={p.src} alt="" className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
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

      {/* ------------------------------------------------ news + changes */}
      <section className="container-custom grid gap-12 py-16 lg:grid-cols-2">
        <div>
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-2xl">What is going on</h2>
            <Link href="/news" className="text-sm font-bold text-teal hover:text-teal-deep">
              All dispatches
            </Link>
          </div>
          <Link href={`/news/${lead.slug}`} className="card-hover block p-6">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">
              {lead.category} · {formatDate(lead.date)}
            </span>
            <span className="mt-2 block text-xl font-extrabold leading-snug">{lead.title}</span>
            <span className="mt-2 block text-sm text-ink-soft">{lead.dek}</span>
          </Link>
          <ul className="mt-3 divide-y divide-sand-line">
            {rest.map((post) => (
              <li key={post.slug} className="py-3">
                <Link href={`/news/${post.slug}`} className="font-bold hover:text-teal">
                  {post.title}
                </Link>
                <span className="block text-xs text-ink-faint">{formatDate(post.date)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-5 text-2xl">Openings and closings</h2>
          <ChangeLog limit={4} />
        </div>
      </section>

      {/* ------------------------------------------------------ newsletter */}
      <section id="newsletter" className="container-custom scroll-mt-24 pb-16">
        <div className="grid gap-6 rounded-xl2 bg-teal-soft p-8 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-teal">
              <Mail className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-[0.16em]">The Weekend Drop</span>
            </p>
            <h2 className="mt-3 text-3xl">What is worth doing this weekend, once a week.</h2>
            <p className="mt-2 text-ink-soft">One email. Where to eat, what is open, what is happening.</p>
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
