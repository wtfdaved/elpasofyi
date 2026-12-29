import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin } from 'lucide-react';
import PageHero from '../../components/PageHero';
import Breadcrumbs from '../../components/Breadcrumbs';
import SaveButton from '../../components/SaveButton';
import ShareBar from '../../components/ShareBar';
import AdSlot from '../../components/AdSlot';
import NearMeSort from '../../components/NearMeSort';
import ReadAlongSignup from '../../components/ReadAlongSignup';
import { BEST_LISTS, byZone, getList, listSize, placesFor, thingsFor, type BestList } from '../../content/best-lists';
import { EAT_CHECKED, checkedOn, type Place } from '../../content/places';
import { THINGS_VERIFIED, type Thing } from '../../content/things-to-do';
import { PINS } from '../../content/pins';
import { SITE } from '../../content/site';
import { longDate } from '../../lib/links';

export function generateStaticParams() {
  return BEST_LISTS.filter((l) => listSize(l) >= 3).map((l) => ({ slug: l.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const list = getList(slug);
  if (!list) return { title: 'Not found' };
  const n = listSize(list);
  const description = `${n} picks. ${list.intro}`.slice(0, 300);
  const url = `${SITE.url}/best/${list.slug}`;
  return {
    title: list.seoTitle,
    description,
    alternates: { canonical: `/best/${list.slug}` },
    openGraph: { title: list.seoTitle, description, url, type: 'website', siteName: SITE.name },
    twitter: { card: 'summary_large_image', title: list.seoTitle, description },
  };
}

function PlaceCard({ p }: { p: Place }) {
  const pin = PINS[`eat/${p.slug}`];
  return (
    <li
      className="relative"
      data-near-item
      {...(pin ? { 'data-lat': pin.lat, 'data-lng': pin.lng } : {})}
    >
      <Link href={`/eat/${p.slug}`} className="card-hover flex h-full flex-col p-5 pb-14">
        <span className="flex items-start justify-between gap-3">
          <span className="chip">{p.kind}</span>
          <span className="text-xs font-bold text-sage" aria-label={`Price ${p.price}`}>
            {p.price}
          </span>
        </span>
        <span className="mt-3 text-lg font-bold leading-snug text-ink">{p.name}</span>
        <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
          <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" /> {p.area}
          <span data-near-miles className="font-semibold text-teal" />
        </span>
        <span className="mt-3 text-sm leading-relaxed text-ink-soft">{p.blurb}</span>
        {p.order && (
          <span className="mt-2 text-sm text-ink-soft">
            <strong className="font-semibold text-ink">Order:</strong> {p.order}
          </span>
        )}
      </Link>
      <span className="absolute bottom-4 right-4">
        <SaveButton id={`eat/${p.slug}`} name={p.name} compact />
      </span>
    </li>
  );
}

function ThingCard({ t }: { t: Thing }) {
  const pin = PINS[`do/${t.slug}`];
  return (
    <li className="relative" data-near-item {...(pin ? { 'data-lat': pin.lat, 'data-lng': pin.lng } : {})}>
      <Link href={`/do/${t.slug}`} className="card-hover flex h-full flex-col p-5 pb-14">
        <span className="flex items-start justify-between gap-3">
          <span className="chip">{t.kind}</span>
          {t.cost && <span className="text-[0.65rem] font-bold uppercase tracking-wider text-sage">{t.cost}</span>}
        </span>
        <span className="mt-3 text-lg font-bold leading-snug text-ink">{t.name}</span>
        <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
          <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" /> {t.area}
          <span data-near-miles className="font-semibold text-teal" />
        </span>
        <span className="mt-3 text-sm leading-relaxed text-ink-soft">{t.blurb}</span>
        {t.note && <span className="mt-2 rounded-lg bg-sand/60 px-3 py-2 text-xs text-ink-soft">{t.note}</span>}
      </Link>
      <span className="absolute bottom-4 right-4">
        <SaveButton id={`do/${t.slug}`} name={t.name} compact />
      </span>
    </li>
  );
}

const GRID = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

export default async function BestListPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = getList(slug);
  if (!list || listSize(list) < 3) notFound();

  const isDo = list.group === 'do';
  const places = isDo ? [] : placesFor(list);
  const things = isDo ? thingsFor(list) : [];
  const items = isDo
    ? things.map((t) => ({ name: t.name, url: `${SITE.url}/do/${t.slug}` }))
    : places.map((p) => ({ name: p.name, url: `${SITE.url}/eat/${p.slug}` }));
  const grouped = !isDo && list.group !== 'area' && places.length > 12 ? byZone(places) : null;
  const checked = isDo ? THINGS_VERIFIED : places.map(checkedOn).sort().at(-1) ?? EAT_CHECKED;
  const related = list.related.map(getList).filter((l): l is BestList => Boolean(l) && listSize(l as BestList) >= 3);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: list.title,
    url: `${SITE.url}/best/${list.slug}`,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero eyebrow="Best of El Paso" title={list.title} dek={list.intro}>
        <p className="text-sm text-ink-soft">
          <strong className="font-semibold text-ink">{items.length} picks.</strong> {isDo ? `Listings last checked ${longDate(checked)}.` : `Each listing was checked on its own day, most recently ${longDate(checked)}.`}
          City-defining places come first, then A to Z.
        </p>
      </PageHero>

      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Best of El Paso', href: '/best' }, { label: list.title }]} className="mb-6" />
        <NearMeSort />

        <div data-near-list>
          {grouped ? (
            grouped.map((g) => (
              <section key={g.zone} className="mt-8" data-near-group>
                <h2 className="text-xl sm:text-2xl">
                  {g.zone} <span className="text-base font-normal text-ink-faint">({g.places.length})</span>
                </h2>
                <ul className={`mt-4 ${GRID}`}>
                  {g.places.map((p) => (
                    <PlaceCard key={p.slug} p={p} />
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <ul className={`mt-6 ${GRID}`}>
              {isDo ? things.map((t) => <ThingCard key={t.slug} t={t} />) : places.map((p) => <PlaceCard key={p.slug} p={p} />)}
            </ul>
          )}
        </div>

        <AdSlot place="list" className="mt-12" />

        <div className="mt-12 grid gap-8 border-t border-sand-line pt-8 md:grid-cols-2">
          <section>
            <h2 className="text-xl">More lists</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {related.map((l) => (
                <li key={l.slug}>
                  <Link href={`/best/${l.slug}`} className="font-semibold text-sun hover:text-sun-deep">
                    {l.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/best" className="font-semibold text-ink hover:text-sun">
                  All the Best of El Paso lists →
                </Link>
              </li>
            </ul>
          </section>
          <section>
            <h2 className="text-xl">Go deeper</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {list.more && (
                <li>
                  <Link href={list.more.href} className="font-semibold text-sun hover:text-sun-deep">
                    {list.more.label}
                  </Link>
                </li>
              )}
              <li>
                <Link href={isDo ? '/do' : '/eat'} className="font-semibold text-sun hover:text-sun-deep">
                  {isDo ? 'Every thing to do, with filters' : 'Every place to eat, with filters'}
                </Link>
              </li>
              <li>
                <Link href="/map" className="font-semibold text-sun hover:text-sun-deep">
                  See them on the map
                </Link>
              </li>
              <li>
                <Link href="/submit" className="font-semibold text-ink hover:text-sun">
                  Know a place we missed? Tell us
                </Link>
              </li>
            </ul>
          </section>
        </div>
        <ShareBar title={list.seoTitle} path={`/best/${list.slug}`} className="mt-10" />
        <ReadAlongSignup />
      </div>
    </>
  );
}
