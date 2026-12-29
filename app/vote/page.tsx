import type { Metadata } from 'next';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import ShareBar from '../components/ShareBar';
import WeekendDropSignup from '../components/WeekendDropSignup';
import VoteCategoryGrid from '../components/VoteCategoryGrid';
import { elPasoToday } from '../content/sponsors';
import {
  RC_CLOSES,
  RC_EDITION,
  RC_LIVE,
  RC_OPENS,
  RC_RULES,
  RC_YEAR,
  nominees,
  rcDateLabel,
  rcPhaseHere,
} from '../content/readers-choice';

export const revalidate = 3600;

const TITLE = `El Paso Readers' Choice ${RC_YEAR}`;

export const metadata: Metadata = {
  title: `${TITLE}: vote for the best food and drink in El Paso`,
  description: `Vote for El Paso's best tacos, Mexican food, coffee, bars and more. Free, no sign-up. The January edition runs through ${rcDateLabel(RC_CLOSES, true)}, then a new ballot every month.`,
  alternates: { canonical: '/vote' },
  openGraph: {
    title: `${TITLE}: who has the best tacos in El Paso?`,
    description: 'Vote for your favorite local places every month. One vote per category each day.',
    url: '/vote',
  },
};

export default function VotePage() {
  const phase = rcPhaseHere(elPasoToday());
  const cats = RC_LIVE.map((c) => ({ slug: c.slug, title: c.title, dek: c.dek, count: nominees(c).length }));
  const when =
    phase === 'before'
      ? `The January edition opens ${rcDateLabel(RC_OPENS)} and runs through ${rcDateLabel(RC_CLOSES, true)}.`
      : phase === 'open'
        ? `The January edition is open through ${rcDateLabel(RC_CLOSES, true)}, with a new ballot every month after that. Vote once per category every day.`
        : 'January voting has closed. See the results in each category.';

  return (
    <>
      <PageHero
        eyebrow={`Readers' Choice ${RC_YEAR}: ${RC_EDITION}`}
        title="Vote for the best of El Paso"
        dek={`${cats.length} categories, every one a local place from our Eat & Drink guide. ${when}`}
      >
        <ShareBar path="/vote" title={TITLE} text="Who has the best tacos in El Paso? Vote in the El Paso FYI Readers' Choice:" />
      </PageHero>

      <div className="container-custom py-12">
        <Breadcrumbs items={[{ label: "Readers' Choice" }]} />

        <h2 className="mt-8 flex items-center gap-2 text-2xl">
          <Trophy className="h-5 w-5 text-gold" aria-hidden /> Pick a category
        </h2>
        <div className="mt-6">
          <VoteCategoryGrid categories={cats} />
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_22rem]">
          <section aria-labelledby="rules-h" className="max-w-prose">
            <h2 id="rules-h" className="text-2xl">How the vote works</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-ink-soft">
              {RC_RULES.map((r) => (
                <li key={r} className="leading-relaxed">{r}</li>
              ))}
            </ul>
            <p className="mt-6 leading-relaxed text-ink-soft">
              Is your favorite missing? <Link href="/submit" className="font-bold text-sun hover:text-sun-deep">Tell us about it</Link>.
              If it is local and open, we will check it and add it to the guide and the ballot.
            </p>
          </section>
          <WeekendDropSignup />
        </div>
      </div>
    </>
  );
}
