import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../../components/PageHero';
import Breadcrumbs from '../../components/Breadcrumbs';
import MatchQuiz from './MatchQuiz';
import { NEIGHBORHOODS } from '../../content/neighborhoods';
import { STAY_FOR_NEIGHBORHOOD } from '../../content/stay-guide';

export const metadata: Metadata = {
  title: 'Which El Paso Neighborhood Fits You? Take the Quiz',
  description:
    'Three questions match you with the part of El Paso that fits your trip, from walkable downtown and Kern Place to the Mission Trail, the West Side and the trailheads of the Northeast.',
  alternates: { canonical: '/neighborhoods/match' },
};

export default function NeighborhoodMatchPage() {
  const hoods = NEIGHBORHOODS.map((n) => ({
    slug: n.slug,
    name: n.name,
    oneLiner: n.oneLiner,
    goIf: n.goIf,
    stayHref: STAY_FOR_NEIGHBORHOOD[n.slug],
  }));
  return (
    <>
      <PageHero
        eyebrow="Neighborhood match"
        title="Which part of El Paso fits you?"
        dek="El Paso is 25 miles long, so where you base yourself shapes the whole trip. Three questions, one match, and where to stay there."
      />
      <div className="container-custom max-w-3xl py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Neighborhoods', href: '/neighborhoods' }, { label: 'Find your match' }]} className="mb-6" />
        <MatchQuiz hoods={hoods} />
        <p className="mt-10 text-sm text-ink-soft">
          Rather read them all? <Link href="/neighborhoods" className="font-semibold text-sun hover:text-sun-deep">Every neighborhood, block by block</Link>.
          Know the city already? <Link href="/quiz" className="font-semibold text-sun hover:text-sun-deep">Take the El Paso quiz</Link>.
        </p>
      </div>
    </>
  );
}
