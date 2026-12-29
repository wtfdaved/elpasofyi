import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '../../components/PageHero';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareBar from '../../components/ShareBar';
import WeekendDropSignup from '../../components/WeekendDropSignup';
import VoteBallot from '../../components/VoteBallot';
import { elPasoToday } from '../../content/sponsors';
import { RC_LIVE, nominees, rcCategory, rcDateLabel, rcPhaseHere, rcRound } from '../../content/readers-choice';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return RC_LIVE.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const cat = rcCategory(category);
  if (!cat) return {};
  const round = rcRound(elPasoToday());
  const title = `${cat.title} in El Paso: Readers' Choice ${round.year}`;
  return {
    title,
    description: `Vote for the ${cat.title.replace(/^Best/, 'best')} in El Paso. ${nominees(cat).length} local places are on the ballot. One vote a day in the ${round.label}, through ${rcDateLabel(round.closes, true)}.`,
    alternates: { canonical: `/vote/${cat.slug}` },
    openGraph: { title, description: `${cat.dek} Cast your vote.`, url: `/vote/${cat.slug}` },
  };
}

export default async function VoteCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const cat = rcCategory(category);
  if (!cat) notFound();

  const today = elPasoToday();
  const phase = rcPhaseHere(today);
  const round = rcRound(today);
  const i = RC_LIVE.findIndex((c) => c.slug === cat.slug);
  const next = RC_LIVE[(i + 1) % RC_LIVE.length];
  const places = nominees(cat).map((p) => ({ slug: p.slug, name: p.name, kind: p.kind, area: p.area }));

  return (
    <>
      <PageHero eyebrow={`Readers' Choice ${round.year}: ${round.label}`} title={cat.title} dek={`${cat.dek} ${places.length} local places are on the ballot.`}>
        <ShareBar
          path={`/vote/${cat.slug}`}
          title={`${cat.title} in El Paso: Readers' Choice`}
          text={`${cat.title} in El Paso: who gets your vote? Cast yours in the El Paso FYI Readers' Choice:`}
        />
      </PageHero>

      <div className="container-custom py-12">
        <Breadcrumbs items={[{ label: "Readers' Choice", href: '/vote' }, { label: cat.title }]} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <VoteBallot
            category={cat.slug}
            title={cat.title}
            places={places}
            phase={phase}
            opensLabel={rcDateLabel(round.opens)}
            next={next.slug !== cat.slug ? { slug: next.slug, title: next.title } : undefined}
          />
          <aside className="space-y-6">
            <WeekendDropSignup />
            <nav aria-label="Other categories" className="card p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">More categories</p>
              <ul className="mt-3 space-y-2 text-sm">
                {RC_LIVE.filter((c) => c.slug !== cat.slug).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/vote/${c.slug}`} className="font-bold text-ink-soft hover:text-sun">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/vote" className="mt-4 inline-block text-sm font-bold text-sun hover:text-sun-deep">
                How the vote works
              </Link>
            </nav>
          </aside>
        </div>
      </div>
    </>
  );
}
