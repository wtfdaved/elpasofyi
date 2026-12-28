import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import { VENUES, VENUES_CHECKED } from '../content/venues';
import { longDate } from '../lib/links';

export const metadata: Metadata = {
  title: 'El Paso Venue Guide: Bag Rules, Parking and Tickets',
  description:
    'Before a show or a game in El Paso: clear bag rules, cash or card, re-entry, kids’ tickets, parking and where to buy tickets safely at the Plaza Theatre, Sun Bowl, Don Haskins Center, Southwest University Park and more.',
  alternates: { canonical: '/venues' },
};

/** The rules that differ most from venue to venue, side by side. */
const COMPARE: { venue: string; cash: string; reentry: string; kids: string }[] = [
  { venue: 'plaza-theatre', cash: 'Cashless', reentry: 'Varies by show', kids: 'Age 2 and up' },
  { venue: 'southwest-university-park', cash: 'Cashless', reentry: 'None', kids: 'Age 3 and up' },
  { venue: 'sun-bowl-stadium', cash: 'Parking by card', reentry: 'With scanned ticket', kids: 'Not stated' },
  { venue: 'don-haskins-center', cash: 'Parking by card', reentry: 'With scanned ticket', kids: 'Age 2 and up' },
  { venue: 'el-paso-county-coliseum', cash: 'Cash or card', reentry: 'Not stated', kids: 'Not stated' },
];

export default function VenuesPage() {
  const th = 'px-3 py-2 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-faint';
  const td = 'px-3 py-2 align-top';
  return (
    <>
      <PageHero
        eyebrow="Venue guide"
        title="Going to a show or a game? Read this first"
        dek="Every big El Paso venue has its own rules on bags, cash, re-entry and kids. Here is what each one says, where to park, and where to buy tickets without getting burned."
      />
      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Venue guide' }]} className="mb-6" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VENUES.map((v) => (
            <li key={v.slug}>
              <Link href={`/venues/${v.slug}`} className="card-hover flex h-full flex-col p-5">
                <span className="chip self-start">{v.kind}</span>
                <span className="mt-3 text-lg font-bold leading-snug text-ink">{v.short}</span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
                  <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" /> {v.area}
                </span>
                <span className="mt-3 text-sm leading-relaxed text-ink-soft">{v.hosts}</span>
                <span className="mt-3 text-sm font-semibold text-sun">Bags, parking and tickets →</span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-14">
          <h2 className="text-2xl">The rules that catch people out</h2>
          <p className="mt-2 max-w-prose text-sm text-ink-soft">
            All of these venues use a clear bag rule. The Abraham Chavez Theatre and the Convention Center follow the same El
            Paso Live rules as the Plaza Theatre.
          </p>
          <div className="mt-5 max-w-3xl overflow-x-auto rounded-xl2 border border-sand-line bg-white">
            <table className="w-full text-sm">
              <thead className="bg-sand/60">
                <tr>
                  <th className={th}>Venue</th>
                  <th className={th}>Cash?</th>
                  <th className={th}>Re-entry</th>
                  <th className={th}>Kids need a ticket</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => {
                  const v = VENUES.find((x) => x.slug === row.venue)!;
                  return (
                    <tr key={row.venue} className="border-t border-sand-line">
                      <td className={td}>
                        <Link href={`/venues/${v.slug}`} className="font-semibold text-ink hover:text-sun">
                          {v.short}
                        </Link>
                      </td>
                      <td className={td}>{row.cash}</td>
                      <td className={td}>{row.reentry}</td>
                      <td className={td}>{row.kids}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Who plays where, and the next home dates: <Link href="/sports" className="font-semibold text-sun hover:text-sun-deep">El Paso sports</Link>. What is on this weekend: <Link href="/this-weekend" className="font-semibold text-sun hover:text-sun-deep">This Weekend</Link>.
          </p>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-ink-faint">Checked with each venue {longDate(VENUES_CHECKED)}</p>
        </section>
      </div>
    </>
  );
}
