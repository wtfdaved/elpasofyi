import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import { BEST_LISTS, LIST_GROUPS, listSize } from '../content/best-lists';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Best of El Paso: Tacos, Brunch, Bars, Museums and More',
  description:
    'Every elpaso.fyi list in one place: the best Mexican food, tacos, brunch, coffee, bars, cheap eats, patios, date night, museums, free things to do and sunset spots in El Paso, Texas.',
  alternates: { canonical: '/best' },
};

export default function BestHub() {
  const lists = BEST_LISTS.filter((l) => listSize(l) >= 3);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Best of El Paso',
    url: `${SITE.url}/best`,
    hasPart: lists.map((l) => ({ '@type': 'WebPage', name: l.title, url: `${SITE.url}/best/${l.slug}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Best of El Paso"
        title="The lists"
        dek="Short answers to the questions people actually ask. Where are the best tacos? Where can I sit outside? What is free? Every list is built from places we have checked, so it only names places that are on the site."
      />
      <div className="container-custom py-12 sm:py-14">
        <Breadcrumbs items={[{ label: 'Best of El Paso' }]} className="mb-8" />
        {LIST_GROUPS.map((g) => {
          const inGroup = lists.filter((l) => l.group === g.group);
          if (!inGroup.length) return null;
          return (
            <section key={g.group} className="mb-12" aria-labelledby={`best-${g.group}`}>
              <h2 id={`best-${g.group}`} className="text-2xl sm:text-3xl">
                {g.title}
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {inGroup.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/best/${l.slug}`} className="card-hover flex h-full flex-col p-5">
                      <span className="text-lg font-bold leading-snug text-ink">{l.title}</span>
                      <span className="mt-1 text-sm text-ink-soft">{l.card}</span>
                      <span className="mt-3 text-xs font-bold uppercase tracking-wider text-ink-faint">
                        {listSize(l)} {listSize(l) === 1 ? 'pick' : 'picks'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
