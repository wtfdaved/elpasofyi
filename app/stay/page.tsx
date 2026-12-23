import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  ChevronDown,
  ExternalLink,
  Footprints,
  Home,
  Map as MapIcon,
  MapPin as MapPinIcon,
  Navigation,
  Search,
  Tent,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import { AFFILIATE_NOTE } from '../components/BookStay';
import BookingBox from '../components/BookingBox';
import { inline } from '../components/Prose';
import StayFinder, { type FinderStay } from '../components/StayFinder';
import Stay22Map from '../components/Stay22Map';
import StayNav from '../components/StayNav';
import AreaTabs, { AreaPanel } from '../components/AreaTabs';
import { EXPEDIA_FOR_STAY, PARTNER_STAYS, partnerStay, type PartnerStay } from '../content/partner-stays';
import { QUICK_PICKS, STAY_AREAS, stayFaqs, type StayArea } from '../content/stay-guide';
import { AREA_SPOTS, FEATURES, FEATURE_LABEL, MAP_LANDMARKS } from '../content/stay-finder';
import { STAYS, type Stay } from '../content/stays';
import { SITE } from '../content/site';
import { PINS } from '../content/pins';
import { getPhoto } from '../content/photos';
import { mapsUrl, stay22CityUrl, stay22Url } from '../lib/links';
import { walkLabel, walkMinutes } from '../lib/geo';

const TITLE = 'Where to Stay in El Paso: Best Areas and Hotels';
const DESCRIPTION =
  'Where to stay in El Paso, area by area: downtown for a first visit, UTEP for the Sun Bowl, the airport for early flights, and houses for groups.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/stay' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/stay`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og-image.svg'] },
};

/** One note for every booking button on the page: Stay22 (Booking.com), Expedia and Vrbo. */
const BOOKING_NOTE =
  'The booking buttons below are affiliate links to Booking.com (through Stay22), Expedia and Vrbo. If you book, we may earn a commission at no cost to you. It never changes which places we list.';
const SHORT_NOTE = 'Booking buttons are affiliate links: if you book, we may earn a commission at no cost to you.';
/** One muted line above a card's booking buttons, for readers who jump straight to one card. */
const CARD_NOTE = 'We may earn a commission if you book.';

/** The downtown spots each hotel's walking times are measured to. All three are pinned in pins.ts. */
const LANDMARKS = ['san-jacinto-plaza', 'el-paso-museum-of-history', 'mexican-american-cultural-center'] as const;
const LANDMARK_LABEL: Record<(typeof LANDMARKS)[number], string> = {
  'san-jacinto-plaza': 'San Jacinto Plaza',
  'el-paso-museum-of-history': 'Museum of History',
  'mexican-american-cultural-center': 'the Cultural Center',
};

/** The Expedia creator link for a STAYS card, where we have one. */
function expediaFor(stay: Stay) {
  const id = Object.keys(EXPEDIA_FOR_STAY).find((k) => EXPEDIA_FOR_STAY[k] === stay.slug);
  return id ? partnerStay(id)?.url : undefined;
}

function pinFor(stay: Stay) {
  return PINS[`stay/${stay.slug}`];
}

function walks(stay: Stay) {
  const from = pinFor(stay);
  if (!from || stay.area !== 'Downtown') return [];
  return LANDMARKS.flatMap((slug) => {
    const to = PINS[`do/${slug}`];
    return to ? [{ slug, label: LANDMARK_LABEL[slug], text: walkLabel(from, to), minutes: walkMinutes(from, to) }] : [];
  });
}

/** The part of town a hand-written stay (stays.ts) belongs to. */
function areaKeyOf(stay: Stay) {
  return stay.area === 'Downtown' ? 'downtown' : 'sunland';
}

/** The hand-written stays (stays.ts) that belong to an area of the guide. */
function featuredFor(area: StayArea): Stay[] {
  return STAYS.filter((s) => areaKeyOf(s) === area.key);
}

/** Expedia hotels and Vrbo houses in an area, leaving out the four that already have a full card. */
function partnersFor(area: StayArea, kind: PartnerStay['kind']) {
  if (area.key === 'sunland') return [];
  const list = PARTNER_STAYS.filter((s) => s.area === area.key && s.kind === kind && !EXPEDIA_FOR_STAY[s.id]);
  return kind === 'rental' ? list.sort((a, b) => (b.sleeps ?? 0) - (a.sleeps ?? 0)) : list;
}

/** Stay22's "check prices" link for a hand-written stay, the same one BookStay makes. */
function stay22For(stay: Stay) {
  if (stay.bookable === false || !stay.address) return undefined;
  return stay22Url({ hotelname: stay.name, address: stay.address, campaign: 'stay_page' });
}

/** Plain text for the FAQ markup: [label](url) becomes label. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

function Features({ id, sleeps, house }: { id: string; sleeps?: number; house?: boolean }) {
  const f = (FEATURES[id] ?? []).filter((x) => !(house && x === 'kitchen'));
  if (!f.length && !sleeps) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="What it has">
      {sleeps && (
        <li className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-0.5 text-[0.7rem] font-bold text-teal-deep">
          <Users className="h-3 w-3" /> Sleeps {sleeps}
        </li>
      )}
      {f.map((x) => (
        <li key={x} className="rounded-full bg-sand-deep px-2.5 py-0.5 text-[0.7rem] font-bold text-ink-soft">
          {FEATURE_LABEL[x]}
        </li>
      ))}
    </ul>
  );
}

/** Card width inside a swipeable row: most of the screen on a phone, a grid from large screens up. */
const SLIDE = 'w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-auto';

/** A hotel we wrote up ourselves: photo where we have one, walking times, both booking links, and our notes in a fold. */
function StayFeature({ stay }: { stay: Stay }) {
  const photo = getPhoto(`stay/${stay.slug}`);
  const w = walks(stay);
  const expedia = expediaFor(stay);
  const stay22 = stay22For(stay);
  const Icon = stay.bookable === false ? Tent : BedDouble;
  return (
    <article id={stay.slug} className={`stay-card ${SLIDE} flex scroll-mt-32 flex-col overflow-hidden rounded-xl2 border border-sand-line bg-white`}>
      {photo ? (
        <figure className="relative h-40 bg-sand-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          <figcaption className="absolute bottom-0 left-0 right-0 bg-ink/60 px-3 py-1 text-[0.65rem] text-white">
            Photo:{' '}
            <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {photo.author}
            </a>
            ,{' '}
            {photo.licenseUrl ? (
              <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline">
                {photo.license}
              </a>
            ) : (
              photo.license
            )}
          </figcaption>
        </figure>
      ) : (
        <div aria-hidden className="flex h-14 items-center gap-2 bg-sun-fade px-5 text-sun">
          <Icon className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-widest">{stay.kind}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="text-sun">{stay.bestFor}</span>
          <span className="ml-auto text-ink-faint" aria-label={`Price ${stay.price.length} of 3`}>
            {stay.price}
          </span>
        </div>
        <h3 className="mt-1.5 text-lg font-extrabold leading-snug">{stay.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0" /> {stay.address ?? stay.area}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{stay.blurb}</p>
        <Features id={stay.slug} />
        {w.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Walking times">
            {w.map((x) => (
              <li key={x.slug} className="flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-0.5 text-[0.7rem] font-bold text-teal-deep">
                <Footprints className="h-3 w-3" /> {x.text} to {x.label}
              </li>
            ))}
          </ul>
        )}
        <details className="group mt-3 text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-1 font-bold text-ink-soft hover:text-teal">
            Why we like it <ChevronDown aria-hidden className="h-4 w-4 transition group-open:rotate-180" />
          </summary>
          <ul className="mt-2 space-y-1.5">
            {stay.why.map((x) => (
              <li key={x} className="flex gap-2 leading-relaxed text-ink-soft">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                {x}
              </li>
            ))}
          </ul>
          {stay.note && <p className="mt-2 text-xs leading-relaxed text-ink-faint">{stay.note}</p>}
        </details>

        <div className="mt-auto pt-4">
          {stay.bookable !== false && (stay22 || expedia) && (
            <p className="mb-2 text-[0.7rem] leading-snug text-ink-faint">{CARD_NOTE}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {stay.bookable === false && stay.website ? (
              <a href={stay.website} target="_blank" rel="noopener noreferrer" className="btn-base rounded-xl bg-teal px-4 py-2.5 text-white hover:bg-teal-deep">
                See the trailers on Ardovino’s site <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              stay22 && (
                <a href={stay22} target="_blank" rel="sponsored noopener noreferrer" className="btn-base rounded-xl bg-teal px-4 py-2.5 text-white hover:bg-teal-deep">
                  Check prices and dates <ExternalLink className="h-4 w-4" />
                </a>
              )
            )}
            {expedia && (
              <a href={expedia} target="_blank" rel="sponsored noopener noreferrer" className="text-sm font-bold text-ink-soft hover:text-teal">
                Or on Expedia
              </a>
            )}
            <a
              href={mapsUrl(stay.name, stay.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-teal"
            >
              <Navigation className="h-3.5 w-3.5" /> Directions
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

/** A hotel on Expedia or a house on Vrbo, with its booking button. */
function PartnerCard({ stay }: { stay: PartnerStay }) {
  const house = stay.kind === 'rental';
  const Icon = house ? Home : BedDouble;
  return (
    <article id={stay.id} className={`stay-card ${SLIDE} flex scroll-mt-32 flex-col overflow-hidden rounded-xl2 border border-sand-line bg-white`}>
      <div aria-hidden className={`flex h-14 items-center gap-2 px-5 ${house ? 'bg-teal-soft text-teal-deep' : 'bg-sand-deep text-ink-soft'}`}>
        <Icon className="h-5 w-5" />
        <span className="text-xs font-bold uppercase tracking-widest">{house ? 'Whole house' : 'Hotel'}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold text-sun">{stay.bestFor}</p>
        <h3 className="mt-1.5 text-lg font-extrabold leading-snug">{stay.name}</h3>
        {stay.blurb && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{stay.blurb}</p>}
        <Features id={stay.id} sleeps={stay.sleeps} house={house} />
        <div className="mt-auto pt-4">
          <p className="mb-2 text-[0.7rem] leading-snug text-ink-faint">{CARD_NOTE}</p>
          <a href={stay.url} target="_blank" rel="sponsored noopener noreferrer" className="btn-base rounded-xl bg-teal px-4 py-2.5 text-white hover:bg-teal-deep">
            {house ? 'See it on Vrbo' : 'See it on Expedia'} <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function StayPage() {
  const downtown = STAYS.filter((s) => s.area === 'Downtown');
  const plazaPin = PINS['do/san-jacinto-plaza'];
  const farthest = Math.max(...downtown.map((s) => (pinFor(s) && plazaPin ? walkMinutes(pinFor(s)!, plazaPin) : 0)));
  const faqs = stayFaqs(farthest);
  const rentals = PARTNER_STAYS.filter((s) => s.kind === 'rental').sort((a, b) => (b.sleeps ?? 0) - (a.sleeps ?? 0));
  const areaName = (key: string) => STAY_AREAS.find((a) => a.key === key)?.name ?? key;
  const cityUrl = stay22CityUrl('stay_page_all');
  const countFor = (a: StayArea) => featuredFor(a).length + partnersFor(a, 'hotel').length + partnersFor(a, 'rental').length;

  // Everything the stay finder sorts, with the same booking links as the cards below.
  const finderStays: FinderStay[] = [
    ...STAYS.map((s): FinderStay => {
      const stay22 = stay22For(s);
      return {
        id: s.slug,
        name: s.name,
        kind: s.bookable === false ? 'trailer' : 'hotel',
        area: areaKeyOf(s),
        bestFor: s.bestFor,
        features: FEATURES[s.slug] ?? [],
        price: s.price,
        link:
          s.bookable === false && s.website
            ? { href: s.website, label: 'See the trailers', sponsored: false }
            : stay22
              ? { href: stay22, label: 'Check prices and dates', sponsored: true }
              : undefined,
      };
    }),
    ...PARTNER_STAYS.filter((s) => !EXPEDIA_FOR_STAY[s.id]).map(
      (s): FinderStay => ({
        id: s.id,
        name: s.name,
        kind: s.kind === 'rental' ? 'house' : 'hotel',
        area: s.area,
        bestFor: s.bestFor,
        sleeps: s.sleeps,
        features: FEATURES[s.id] ?? [],
        link: { href: s.url, label: s.kind === 'rental' ? 'See it on Vrbo' : 'See it on Expedia', sponsored: true },
      }),
    ),
  ];
  const finderAreas = STAY_AREAS.map((a) => ({ key: a.key, id: a.id, name: a.name, bestFor: a.bestFor, around: a.around }));
  const spots = STAY_AREAS.map((a) => ({ key: a.key, name: a.name, ...AREA_SPOTS[a.key] }));
  const landmarks = MAP_LANDMARKS.flatMap((m) => {
    const p = m.pin ? PINS[m.pin] : undefined;
    const lat = p?.lat ?? m.lat;
    const lng = p?.lng ?? m.lng;
    return lat !== undefined && lng !== undefined ? [{ name: m.name, lat, lng }] : [];
  });

  const pageUrl = `${SITE.url}/stay`;
  const lodging = [
    ...STAYS.map((s) => ({
      '@type': 'Hotel',
      name: s.name,
      url: `${pageUrl}#${s.slug}`,
      ...(s.address ? { address: s.address } : {}),
    })),
    ...PARTNER_STAYS.filter((s) => !EXPEDIA_FOR_STAY[s.id]).map((s) => ({
      '@type': s.kind === 'rental' ? 'LodgingBusiness' : 'Hotel',
      name: s.name,
      url: `${pageUrl}#${s.id}`,
    })),
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Where to Stay', item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Where to stay in El Paso',
        url: pageUrl,
        numberOfItems: lodging.length,
        itemListElement: lodging.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Where to Stay"
        title="Where to stay in El Paso"
        dek="El Paso is about 25 miles end to end, so where you sleep decides how much you drive. For a first visit, stay downtown: it is the one part of town you can see on foot. Pick how you want to choose:"
      >
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            { href: '#finder', Icon: Search, t: 'Find my stay', d: 'Answer a few quick questions and we match the part of town and the places.' },
            { href: '#live-map', Icon: MapIcon, t: 'See live prices', d: 'Every place in town on one map, with prices for your dates.' },
            { href: '#areas', Icon: MapPinIcon, t: 'Browse by part of town', d: 'Six areas compared, with every place we would book in each.' },
          ].map(({ href, Icon, t, d }) => (
            <li key={href}>
              <a href={href} className="group flex h-full gap-3 rounded-xl2 border border-sand-line bg-white/90 p-4 hover:border-teal">
                <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-sun" />
                <span>
                  <span className="flex items-center gap-1 font-extrabold text-ink group-hover:text-teal">
                    {t} <ArrowRight aria-hidden className="h-4 w-4" />
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{d}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      <StayNav
        items={[
          { id: 'picks', label: 'Our picks' },
          { id: 'finder', label: 'Find my stay' },
          { id: 'live-map', label: 'Live prices' },
          { id: 'areas', label: 'Parts of town' },
          { id: 'rentals', label: 'Houses for groups' },
          { id: 'questions', label: 'Questions' },
        ]}
      />

      <div className="container-custom py-12 sm:py-14">
        {/* The short answer first, for readers in a hurry */}
        <section id="picks" className="scroll-mt-32" aria-labelledby="picks-h">
          <p className="eyebrow">In a hurry?</p>
          <h2 id="picks-h" className="mt-2 text-2xl sm:text-3xl">
            The short answer: our pick for every kind of trip
          </h2>
          <ul className="-mx-5 mt-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {QUICK_PICKS.map((p) => (
              <li key={p.label} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <a href={p.href} className="group flex h-full items-center gap-3 rounded-xl2 border border-sand-line bg-white px-4 py-3.5 hover:border-teal">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.7rem] font-bold uppercase tracking-widest text-sun">{p.label}</span>
                    <span className="block font-extrabold text-ink group-hover:text-teal">{p.name}</span>
                    <span className="block text-sm leading-snug text-ink-soft">{p.line}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-ink-faint group-hover:text-teal" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-16 border-t border-sand-line pt-12">
          <StayFinder stays={finderStays} areas={finderAreas} spots={spots} landmarks={landmarks} note={BOOKING_NOTE} />
        </div>

        {/* Live prices for every stay in town, from our Stay22 account */}
        <Stay22Map className="mt-16 border-t border-sand-line pt-12" />

        {/* The parts of town, compared, then one at a time */}
        <section id="areas" className="mt-16 scroll-mt-32 border-t border-sand-line pt-12" aria-labelledby="areas-h">
          <p className="eyebrow">Browse by part of town</p>
          <h2 id="areas-h" className="mt-2 text-2xl sm:text-3xl">
            The best areas to stay in El Paso, compared
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">Pick a part of town to see what it is like and every place we would book there.</p>
          <p className="mt-3 max-w-prose text-xs leading-relaxed text-ink-faint">{BOOKING_NOTE}</p>
          <AreaTabs
            areas={STAY_AREAS.map((a) => ({ id: a.id, name: a.name, count: countFor(a), bestFor: a.bestFor, around: a.around }))}
          >
        {/* One section per part of town, with its stays in a swipeable row */}
        {STAY_AREAS.map((area, n) => {
          const featured = featuredFor(area);
          const hotels = partnersFor(area, 'hotel');
          const houses = partnersFor(area, 'rental');
          const count = featured.length + hotels.length + houses.length;
          return (
            <AreaPanel key={area.id} id={area.id} className="mt-6 rounded-xl2 border border-sand-line bg-white/50 p-5 sm:p-8">
              <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div>
                  <p className="eyebrow">
                    Part {n + 1} of {STAY_AREAS.length} · {count} {count === 1 ? 'place' : 'places'}
                  </p>
                  <h2 id={`${area.id}-h`} className="mt-2 max-w-3xl text-2xl sm:text-3xl">
                    {area.heading}
                  </h2>
                  <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">{area.intro}</p>
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Close to ${area.name}`}>
                    {area.nearby.map((x) => (
                      <li key={x.href}>
                        <Link href={x.href} className="chip hover:border-teal hover:text-teal">
                          {x.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <aside className="self-start rounded-xl2 bg-sand-deep p-5">
                  <p className="font-extrabold text-ink">Stay here for</p>
                  <ul className="mt-2 space-y-1.5">
                    {area.goodFor.map((g) => (
                      <li key={g} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                        {g}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-ink-soft">
                    <span className="font-bold text-ink">Getting around:</span> {area.around}.{' '}
                    {area.neighborhoods.map((x, i) => (
                      <span key={x.href}>
                        {i === 0 ? 'More on ' : i === area.neighborhoods.length - 1 ? ' and ' : ', '}
                        <Link href={x.href} className="font-semibold text-sun hover:text-sun-deep">
                          {x.label}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </aside>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-xs text-ink-faint">{SHORT_NOTE}</p>
                {count > 1 && (
                  <p className="flex shrink-0 items-center gap-1 text-xs font-bold text-teal lg:hidden">
                    Swipe for all {count} <ArrowRight className="h-3.5 w-3.5" />
                  </p>
                )}
              </div>
              <div className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
                {featured.map((s) => (
                  <StayFeature key={s.slug} stay={s} />
                ))}
                {hotels.map((s) => (
                  <PartnerCard key={s.id} stay={s} />
                ))}
                {houses.map((s) => (
                  <PartnerCard key={s.id} stay={s} />
                ))}
              </div>
              {area.key === 'downtown' && (
                <p className="mt-1 text-xs text-ink-faint">
                  Walking times are estimates from each address, a little longer than a straight line. Price marks are relative: $ is the
                  cheapest of our downtown picks, $$$ the most.
                </p>
              )}
            </AreaPanel>
          );
        })}
          </AreaTabs>
        </section>

        {/* Houses compared */}
        <section id="rentals" className="mt-16 scroll-mt-32 border-t border-sand-line pt-12" aria-labelledby="rentals-h">
          <h2 id="rentals-h" className="text-2xl sm:text-3xl">
            Vacation rentals in El Paso for families and groups
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Coming with family, a team or a crowd for the Sun Bowl? A whole house gives everyone a kitchen and a place to sit
            together. Here are all {rentals.length} houses on this page, biggest first. Check each listing for cleaning fees, pet rules
            and house rules before you book.
          </p>
          <p className="mt-3 text-xs text-ink-faint">{SHORT_NOTE}</p>
          <ul className="mt-4 divide-y divide-sand-line rounded-xl2 border border-sand-line bg-white">
            {rentals.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <span className="flex w-16 shrink-0 items-center gap-1 text-sm font-extrabold text-teal-deep">
                  <Users className="h-4 w-4" /> {s.sleeps}
                </span>
                <span className="min-w-0 flex-1">
                  <a href={`#${s.id}`} className="block font-extrabold text-ink hover:text-teal">
                    {s.name}
                  </a>
                  <span className="block text-sm text-ink-soft">
                    {areaName(s.area)} · {s.bestFor}
                  </span>
                </span>
                <a href={s.url} target="_blank" rel="sponsored noopener noreferrer" className="flex items-center gap-1 text-sm font-bold text-teal hover:text-teal-deep">
                  Vrbo <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-faint">The number is how many each house sleeps. Each name jumps to the house in its part of town.</p>
        </section>

        {/* Why trust this page */}
        <section className="mt-14 grid gap-3 sm:grid-cols-3" aria-label="How we pick">
          {[
            { Icon: BadgeCheck, t: 'Every place checked', d: 'We opened every listing and only wrote what it showed: pools, breakfast, shuttles, pets and how many a house sleeps.' },
            { Icon: Footprints, t: 'Picked by part of town', d: 'El Paso is big. We group stays by where you will spend your days, so you are not driving across town twice a day.' },
            { Icon: Building2, t: 'Live prices, no markup', d: 'Our buttons open live prices and open dates on Booking.com, Expedia or Vrbo. Looking is free, and we never add a fee.' },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="flex gap-3 rounded-xl2 border border-sand-line bg-white p-4">
              <Icon aria-hidden className="h-5 w-5 shrink-0 text-teal" />
              <div>
                <p className="text-sm font-extrabold">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{d}</p>
              </div>
            </div>
          ))}
        </section>

        {/* FAQ */}
        <section id="questions" className="mt-16 scroll-mt-32" aria-labelledby="questions-h">
          <h2 id="questions-h" className="text-2xl sm:text-3xl">
            Questions about where to stay in El Paso
          </h2>
          <div className="mt-5 divide-y divide-sand-line rounded-xl2 border border-sand-line bg-white">
            {faqs.map((f, i) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-extrabold text-ink">
                  <h3 className="text-base font-extrabold leading-snug">{f.q}</h3>
                  <ChevronDown aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">{inline(f.a, `faq-${i}`)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Plan the rest */}
        <section className="mt-16" aria-labelledby="plan-h">
          <h2 id="plan-h" className="text-2xl sm:text-3xl">
            Plan the rest of your trip
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: '/guides/first-48-hours-in-el-paso', label: 'Your first 48 hours in El Paso', line: 'A full weekend, hour by hour.' },
              { href: '/guides/getting-around-el-paso', label: 'Getting around El Paso', line: 'The airport bus, Brio, the streetcar and the bridge.' },
              { href: '/guides/crossing-into-juarez', label: 'Crossing into Juárez on foot', line: 'What to bring, and what not to bring back.' },
              { href: '/guides/weather-and-when-to-visit', label: 'Weather and when to visit', line: 'What each season is like here.' },
              { href: '/plan', label: 'Plan my trip', line: 'Tell us your days and we build the plan.' },
              { href: '/map', label: 'The map', line: 'Every place we list, on one map.' },
            ].map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="group flex h-full flex-col rounded-xl2 border border-sand-line bg-white p-5 hover:border-teal">
                  <span className="font-extrabold text-ink group-hover:text-teal">{g.label}</span>
                  <span className="mt-1 text-sm leading-relaxed text-ink-soft">{g.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Everything else */}
        <p className="mt-16 max-w-prose text-xs leading-relaxed text-ink-faint">
          Both buttons below are affiliate links to Booking.com, through Stay22. {AFFILIATE_NOTE}
        </p>
        <section className="mt-4 grid gap-6 md:grid-cols-2">
          {cityUrl && (
            <div className="rounded-xl2 border border-sand-line bg-white p-7">
              <p className="font-extrabold text-ink">Not seeing what you need?</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                See every hotel and rental in El Paso with live prices, and filter by area, price or reviews.
              </p>
              <a
                href={cityUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="btn-base mt-4 rounded-xl bg-teal text-white hover:bg-teal-deep"
              >
                See every El Paso stay <ExternalLink className="h-4 w-4" />
              </a>
              <p className="mt-3 text-xs text-ink-faint">Opens Booking.com. We may earn a commission at no cost to you.</p>
            </div>
          )}
          <BookingBox kind="cars" campaign="stay_page" />
        </section>

        <p className="mt-10 max-w-prose text-sm leading-relaxed text-ink-faint">
          You can always book direct with the hotel instead. Prices and open dates are on the booking sites, not here, because they
          change by the day.
        </p>
      </div>
    </>
  );
}
