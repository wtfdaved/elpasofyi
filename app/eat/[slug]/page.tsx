import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BedDouble,
  BookOpen,
  CalendarCheck,
  Clock,
  ExternalLink,
  Instagram,
  Map,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import SaveButton from '../../components/SaveButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareBar from '../../components/ShareBar';
import { ballotsFor, rcPhase } from '../../content/readers-choice';
import { elPasoToday } from '../../content/sponsors';
import PagePhoto from '../../components/PagePhoto';
import MapView, { type MapPin as MapViewPin } from '../../components/MapView';
import BookStay, { AFFILIATE_NOTE } from '../../components/BookStay';
import { CATEGORY_LABELS, MEAL_LABELS, PERK_LABELS, PLACES, checkedOn, getPlace, type Place } from '../../content/places';
import { NEIGHBORHOODS } from '../../content/neighborhoods';
import { EAT_AREAS } from '../../content/eat-guide';
import { getPhoto } from '../../content/photos';
import { SITE } from '../../content/site';
import { directionsUrl, longDate, mapsUrl, prettyHost, stay22NearUrl, telHref } from '../../lib/links';
import { milesLabel, nearbyFor } from '../../lib/nearby';
import { listsForPlace } from '../../content/best-lists';
import PrintButton from '../../components/PrintButton';

export function generateStaticParams() {
  return PLACES.map((p) => ({ slug: p.slug }));
}

const PRICE_WORDS: Record<Place['price'], string> = {
  $: 'Inexpensive',
  $$: 'Moderate',
  $$$: 'A splurge',
};

function stateOf(place: Place) {
  return place.zone === 'New Mexico' ? 'NM' : 'TX';
}

function fullAddress(place: Place) {
  return place.address ? `${place.address}, ${place.city ?? 'El Paso'}, ${stateOf(place)}` : undefined;
}

/** The neighborhood guide for a place, when we can tell which one it is. */
function neighborhoodFor(place: Place) {
  const byName = NEIGHBORHOODS.find((n) => n.eat.some((e) => e.toLowerCase() === place.name.toLowerCase()));
  if (byName) return byName;
  const inZone = NEIGHBORHOODS.filter((n) => n.zone === place.zone);
  return inZone.length === 1 ? inZone[0] : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) return { title: 'Not found' };
  const title = `${place.name} — ${place.kind} in ${place.city ?? 'El Paso'}`;
  const description = place.order ? `${place.blurb} What to order: ${place.order}` : place.blurb;
  const url = `${SITE.url}/eat/${place.slug}`;
  return {
    title,
    description,
    alternates: { canonical: `/eat/${place.slug}` },
    openGraph: { title, description, url, type: 'website', siteName: SITE.name },
    twitter: { card: 'summary_large_image', title, description },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-sand-line bg-white px-4 py-3">
      <dt className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-faint">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-snug text-ink">{children}</dd>
    </div>
  );
}

function ActionLink({
  href,
  icon: Icon,
  children,
  primary = false,
  external = true,
}: {
  href: string;
  icon: typeof Phone;
  children: React.ReactNode;
  primary?: boolean;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
        primary ? 'bg-sun text-white hover:bg-sun-deep' : 'border border-sand-line bg-white text-ink hover:border-sun hover:text-sun'
      }`}
    >
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      {children}
    </a>
  );
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) notFound();

  const state = stateOf(place);
  const address = fullAddress(place);
  const near = nearbyFor(place);
  const onLists = listsForPlace(place);
  const hood = neighborhoodFor(place);
  const checked = checkedOn(place);
  const nearSlugs = new Set(near?.eat.map((n) => n.item.slug) ?? []);
  const related = PLACES.filter(
    (p) => p.category === place.category && p.slug !== place.slug && !nearSlugs.has(p.slug),
  ).slice(0, 3);
  const eatArea = EAT_AREAS.find((a) => a.zones.includes(place.zone));
  const hotelsNear = near ? stay22NearUrl(near.pin.lat, near.pin.lng, 'eat_page') : undefined;

  const mapPins: MapViewPin[] = near
    ? [
        {
          key: `eat/${place.slug}`,
          group: 'eat',
          name: place.name,
          kind: place.kind,
          href: `/eat/${place.slug}`,
          address: place.address ?? place.area,
          lat: near.pin.lat,
          lng: near.pin.lng,
        },
        ...near.eat.map((n) => ({
          key: `eat/${n.item.slug}`,
          group: 'eat' as const,
          name: n.item.name,
          kind: n.item.kind,
          href: `/eat/${n.item.slug}`,
          address: n.item.address ?? n.item.area,
          lat: n.pin.lat,
          lng: n.pin.lng,
        })),
        ...near.doThings.map((n) => ({
          key: `do/${n.item.slug}`,
          group: 'do' as const,
          name: n.item.name,
          kind: n.item.kind,
          href: `/do/${n.item.slug}`,
          address: n.item.area,
          lat: n.pin.lat,
          lng: n.pin.lng,
        })),
      ]
    : [];

  const schema = {
    '@context': 'https://schema.org',
    '@type': place.category === 'bar' || place.category === 'brewery' ? 'BarOrPub' : place.category === 'coffee' ? 'CafeOrCoffeeShop' : place.category === 'bakery' ? 'Bakery' : 'Restaurant',
    name: place.name,
    description: place.blurb,
    servesCuisine: place.kind,
    priceRange: place.price,
    url: `${SITE.url}/eat/${place.slug}`,
    ...(place.website || place.instagram
      ? { sameAs: [place.website, place.instagram].filter(Boolean) }
      : {}),
    ...(place.phone ? { telephone: place.phone } : {}),
    ...(place.menuUrl ? { hasMenu: place.menuUrl } : {}),
    ...(place.reservations ? { acceptsReservations: true } : {}),
    ...(near ? { geo: { '@type': 'GeoCoordinates', latitude: near.pin.lat, longitude: near.pin.lng } } : {}),
    hasMap: mapsUrl(place.name, place.address, place.city, state),
    areaServed: place.area,
    address: {
      '@type': 'PostalAddress',
      ...(place.address ? { streetAddress: place.address } : {}),
      addressLocality: place.city ?? 'El Paso',
      addressRegion: state,
      addressCountry: 'US',
    },
  };

  const veg = place.perks?.includes('veg');
  const kids = place.perks?.includes('kids');
  const patio = place.perks?.includes('patio');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article className="container-custom py-10 sm:py-16">
        <Breadcrumbs items={[{ label: 'Eat & Drink', href: '/eat' }, { label: place.name }]} />

        <header className="mt-6 max-w-3xl sm:mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-active">{CATEGORY_LABELS[place.category]}</span>
            <span className="chip">{place.kind}</span>
            <span className="chip">{place.price}</span>
            {place.canon && <span className="chip border-gold bg-gold/15 text-ink">Sun City canon</span>}
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl">{place.name}</h1>
          <p className="mt-3 flex items-start gap-2 text-sm text-ink-faint">
            <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{place.address ? `${place.address} · ${place.area}` : place.area}</span>
          </p>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{place.blurb}</p>

          {/* The things people tap first on a phone: directions, call, menu, site. */}
          <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <ActionLink href={directionsUrl(place.name, place.address, place.city, state)} icon={Navigation} primary>
              Directions
            </ActionLink>
            {place.phone && (
              <ActionLink href={telHref(place.phone)} icon={Phone} external={false}>
                Call
              </ActionLink>
            )}
            {place.menuUrl && (
              <ActionLink href={place.menuUrl} icon={BookOpen}>
                Menu
              </ActionLink>
            )}
            {place.website && (
              <ActionLink href={place.website} icon={ExternalLink}>
                Website
              </ActionLink>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <SaveButton id={`eat/${place.slug}`} name={place.name} />
            <ShareBar path={`/eat/${place.slug}`} title={place.name} />
            <PrintButton label="Print" />
          </div>
          {rcPhase(elPasoToday()) !== 'closed' && ballotsFor(place.slug).length > 0 && (
            <p className="mt-4 text-sm text-ink-soft">
              <span className="font-bold text-ink">On the Readers&rsquo; Choice ballot:</span>{' '}
              {ballotsFor(place.slug).map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && ', '}
                  <Link href={`/vote/${c.slug}`} className="font-bold text-sun hover:text-sun-deep">
                    {c.title}
                  </Link>
                </span>
              ))}
              . Vote once a day.
            </p>
          )}
        </header>

        <PagePhoto photo={getPhoto(`eat/${place.slug}`)} />

        <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4">
          <Fact label="Price">
            {place.price} <span className="font-normal text-ink-soft">{PRICE_WORDS[place.price]}</span>
          </Fact>
          <Fact label="Serves">
            {place.meals.length ? place.meals.map((m) => MEAL_LABELS[m]).join(', ') : place.drinksOnly ? 'Drinks' : 'Check the listing'}
          </Fact>
          <Fact label="Vegetarian">{veg ? 'Real choices' : 'Limited or not listed'}</Fact>
          <Fact label="Reservations">{place.reservations ? 'Takes them' : 'Walk in, or call ahead'}</Fact>
          {kids && <Fact label="Kids">Good with kids</Fact>}
          {patio && <Fact label="Outside">Patio seating</Fact>}
          {place.perks?.includes('cash') && <Fact label="Paying">Cash only</Fact>}
          {place.perks?.includes('takeout') && <Fact label="Seating">Takeout only</Fact>}
          {hood && (
            <Fact label="Neighborhood">
              <Link href={`/neighborhoods/${hood.slug}`} className="text-sun underline underline-offset-4">
                {hood.name}
              </Link>
            </Fact>
          )}
        </dl>

        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-2xl">Why it is on the list</h2>
            <ul className="mt-4 space-y-3">
              {place.why.map((reason) => (
                <li key={reason} className="flex gap-3 text-[1.0625rem] leading-relaxed text-ink-soft">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                  {reason}
                </li>
              ))}
            </ul>

            {place.order && (
              <div className="mt-8 rounded-card border-l-4 border-sun bg-white p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-sun">What to order</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink">{place.order}</p>
                {place.menuUrl && (
                  <a
                    href={place.menuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
                  >
                    See the full menu on {prettyHost(place.menuUrl)} <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            {place.note && (
              <div className="mt-8 rounded-card border-l-4 border-chile bg-white p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-chile">Good to know</p>
                <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-soft">{place.note}</p>
              </div>
            )}

            {near && (
              <section className="mt-10" aria-labelledby="map-h">
                <h2 id="map-h" className="text-2xl">
                  On the map
                </h2>
                <p className="mt-2 text-sm text-ink-faint">
                  {place.name} and what is close by. Tap a dot for the listing.
                </p>
                <MapView pins={mapPins} heightClass="h-72 sm:h-96" showLegend={false} />
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Find it</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {address ?? place.area}
                {place.address && <span className="block text-ink-faint">{place.area}</span>}
              </p>
              <ul className="mt-4 space-y-2 text-sm font-semibold">
                <li>
                  <a
                    href={mapsUrl(place.name, place.address, place.city, state)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sun hover:text-sun-deep"
                  >
                    <Map aria-hidden className="h-4 w-4" /> Open in Maps
                  </a>
                </li>
                {place.phone && (
                  <li>
                    <a href={telHref(place.phone)} className="inline-flex items-center gap-2 text-sun hover:text-sun-deep">
                      <Phone aria-hidden className="h-4 w-4" /> {place.phone}
                    </a>
                  </li>
                )}
                {place.website && (
                  <li>
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 break-all text-sun hover:text-sun-deep"
                    >
                      <ExternalLink aria-hidden className="h-4 w-4 shrink-0" /> {prettyHost(place.website)}
                    </a>
                  </li>
                )}
                {place.instagram && place.instagram !== place.website && (
                  <li>
                    <a
                      href={place.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sun hover:text-sun-deep"
                    >
                      <Instagram aria-hidden className="h-4 w-4" /> Instagram
                    </a>
                  </li>
                )}
                {place.reservations && (
                  <li className="inline-flex items-center gap-2 font-normal text-ink-soft">
                    <CalendarCheck aria-hidden className="h-4 w-4 text-sage" /> Takes reservations on its site
                  </li>
                )}
              </ul>
            </div>

            <div className="card p-6">
              <p className="flex items-center gap-2 font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">
                <Clock aria-hidden className="h-3.5 w-3.5" /> Hours
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                We do not print hours, because they change and a wrong one wastes your drive.{' '}
                <a
                  href={mapsUrl(place.name, place.address, place.city, state)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sun underline underline-offset-4"
                >
                  See today&apos;s hours on Google Maps
                </a>
                {place.phone ? ', or call ahead.' : '.'}
              </p>
            </div>

            {(place.meals.length > 0 || (place.perks?.length ?? 0) > 0) && (
              <div className="card p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Good for</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {place.meals.map((m) => (
                    <li key={m} className="chip">
                      {MEAL_LABELS[m]}
                    </li>
                  ))}
                  {place.perks?.map((x) => (
                    <li key={x} className="chip">
                      {PERK_LABELS[x]}
                    </li>
                  ))}
                  {place.tags.map((tag) => (
                    <li key={tag} className="chip">
                      {tag}
                    </li>
                  ))}
                </ul>
                <Link href="/eat#picker" className="mt-4 inline-block text-sm font-semibold text-sun hover:text-sun-deep">
                  Can’t decide? Let us pick for you →
                </Link>
              </div>
            )}

            {(near?.stays.length || hotelsNear) && (
              <div className="card p-6">
                <p className="flex items-center gap-2 font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">
                  <BedDouble aria-hidden className="h-3.5 w-3.5" /> Staying nearby
                </p>
                {near?.stays.map((s) => (
                  <div key={s.item.slug} className="mt-3">
                    <Link href={`/stay#${s.item.slug}`} className="font-semibold text-ink hover:text-sun">
                      {s.item.name}
                    </Link>
                    <p className="text-xs text-ink-faint">
                      {s.item.kind} · {milesLabel(s.miles)} away
                    </p>
                    <BookStay stay={s.item} campaign="eat_page" className="mt-2 w-full justify-center text-sm" />
                  </div>
                ))}
                {hotelsNear && (
                  <a
                    href={hotelsNear}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
                  >
                    Every hotel near {place.name} <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                  </a>
                )}
                <p className="mt-3 text-xs leading-relaxed text-ink-faint">{AFFILIATE_NOTE}</p>
              </div>
            )}

            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Before you go</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Checked {longDate(checked)}. No place pays to be on this page, and we never print ratings we did not
                earn. Something here out of date?{' '}
                <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
                  Tell us
                </a>
                .
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Run {place.name}?{' '}
                <Link href={`/badge/eat/${place.slug}`} className="font-semibold text-sun underline underline-offset-4">
                  Get your free Featured badge
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>

        {near && near.eat.length > 0 && (
          <section className="mt-14 border-t border-sand-line pt-10" aria-labelledby="near-eat-h">
            <h2 id="near-eat-h" className="text-2xl">
              Close by to eat and drink
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {near.eat.map((n) => (
                <Link key={n.item.slug} href={`/eat/${n.item.slug}`} className="card-hover p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">
                    {milesLabel(n.miles)} · {n.item.price}
                  </p>
                  <h3 className="mt-1 text-lg leading-snug">{n.item.name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{n.item.kind}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {near && near.doThings.length > 0 && (
          <section className="mt-12" aria-labelledby="near-do-h">
            <h2 id="near-do-h" className="text-2xl">
              Make an outing of it
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {near.doThings.map((n) => (
                <Link key={n.item.slug} href={`/do/${n.item.slug}`} className="card-hover p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">{milesLabel(n.miles)} away</p>
                  <h3 className="mt-1 text-lg leading-snug">{n.item.name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{n.item.blurb}</p>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-faint">Distances are straight-line miles between map pins. Driving is farther.</p>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-12 border-t border-sand-line pt-10" aria-labelledby="more-h">
            <h2 id="more-h" className="text-2xl">
              More {CATEGORY_LABELS[place.category].toLowerCase()}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/eat/${r.slug}`} className="card-hover p-6">
                  <h3 className="text-lg leading-snug">{r.name}</h3>
                  <p className="mt-2 text-sm text-ink-soft">{r.blurb}</p>
                </Link>
              ))}
            </div>
            {eatArea && (
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                <Link href={`/eat#${eatArea.id}`} className="text-sun hover:text-sun-deep">
                  Every place to eat in {eatArea.name} →
                </Link>
                <Link href={`/eat?area=${eatArea.key}#picker`} className="text-teal hover:text-teal-deep">
                  Pick one in {eatArea.name} for me →
                </Link>
              </div>
            )}
          </section>
        )}
        {onLists.length > 0 && (
          <section className="mt-12 border-t border-sand-line pt-8" aria-labelledby="lists-h">
            <h2 id="lists-h" className="text-xl">On these lists</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {onLists.map((l) => (
                <li key={l.slug}>
                  <Link href={`/best/${l.slug}`} className="chip hover:border-sun hover:text-sun">
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
