import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../../components/PageHero';
import Breadcrumbs from '../../components/Breadcrumbs';
import WeekendDropSignup from '../../components/WeekendDropSignup';
import VoteResults from '../../components/VoteResults';
import { RC_FIRST_ROUND, RC_MIN_TO_SHOW } from '../../content/readers-choice';

export const metadata: Metadata = {
  title: "El Paso Readers' Choice winners: each month's best local food and drink",
  description:
    "Who El Paso FYI readers picked as the best tacos, Mexican food, coffee, bars and more, month by month. Each month's winners show here once its voting closes.",
  alternates: { canonical: '/vote/results' },
  openGraph: { title: "El Paso Readers' Choice winners", description: "Each month's winners, picked by El Paso FYI readers.", url: '/vote/results' },
};

export default function VoteResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Readers' Choice"
        title="Monthly winners"
        dek="Each month's winners, picked by El Paso FYI readers. A month's results show here only after its voting has closed."
      />

      <div className="container-custom py-12">
        <Breadcrumbs items={[{ label: "Readers' Choice", href: '/vote' }, { label: 'Monthly winners' }]} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            <VoteResults firstLabel={RC_FIRST_ROUND.label} firstNext="February 1" />
            <section aria-labelledby="how-h" className="mt-14 max-w-prose">
              <h2 id="how-h" className="text-2xl">How winners are picked</h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-ink-soft">
                <li className="leading-relaxed">The place with the most votes in a category for the month wins it. Each month starts from zero.</li>
                <li className="leading-relaxed">
                  A category needs at least {RC_MIN_TO_SHOW} votes in a month to name a winner, so a handful of votes never reads as a win.
                </li>
                <li className="leading-relaxed">Votes cannot be bought. Sponsors and featured businesses get no help in the results.</li>
                <li className="leading-relaxed">
                  In December, the monthly winners go head to head in a year-end final. It comes later in the year, and its details will be posted here.
                </li>
              </ul>
              <p className="mt-6 leading-relaxed text-ink-soft">
                <Link href="/vote" className="font-bold text-sun hover:text-sun-deep">
                  Vote in this month&rsquo;s ballot
                </Link>
                .
              </p>
            </section>
          </div>
          <aside>
            <WeekendDropSignup />
          </aside>
        </div>
      </div>
    </>
  );
}
