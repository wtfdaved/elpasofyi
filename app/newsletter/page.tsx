import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarCheck, Mail, MapPin, ShieldCheck } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import NewsletterForm from '../components/NewsletterForm';
import { NEWS, formatDate } from '../content/news';

export const metadata: Metadata = {
  title: 'The Weekend Drop: a Free Weekly Email of Things to Do in El Paso',
  description:
    'One free email a week with what is worth doing in El Paso this weekend: events checked at their source, new places on our lists and the guides that fit the season.',
  alternates: { canonical: '/newsletter' },
};

const WHAT = [
  { icon: CalendarCheck, title: 'This weekend, checked', body: 'Events we have checked at the organizer’s own page, with the dates that matter. No guesses, no last year’s flyer.' },
  { icon: MapPin, title: 'From the same guide', body: 'The same checked listings and guides you find on elpaso.fyi, picked for the weekend ahead.' },
  { icon: ShieldCheck, title: 'Short, and yours to stop', body: 'One email a week. Every issue has an unsubscribe link, and your address is used only to send the newsletter.' },
];

export default function NewsletterPage() {
  const recent = NEWS.filter((p) => p.category === 'Events')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);
  return (
    <>
      <PageHero
        eyebrow="The Weekend Drop"
        title="El Paso’s weekend, in one free email"
        dek="What is worth doing in El Paso this weekend, checked at the source and sent once a week. Free, short, and easy to stop."
      >
        <div className="max-w-xl rounded-xl2 bg-white/90 p-5 shadow-sm">
          <p className="flex items-center gap-2 text-teal">
            <Mail aria-hidden className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-[0.16em]">Get the Weekend Drop</span>
          </p>
          <div className="mt-3">
            <NewsletterForm />
          </div>
        </div>
      </PageHero>

      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'The Weekend Drop' }]} className="mb-6" />
        <h2 className="text-2xl">What is in it</h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {WHAT.map(({ icon: Icon, title, body }) => (
            <li key={title} className="card p-6">
              <Icon aria-hidden className="h-5 w-5 text-sun" />
              <h3 className="mt-3 font-heading text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
            </li>
          ))}
        </ul>

        {recent.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl">The kind of picks you get</h2>
            <p className="mt-1 text-sm text-ink-soft">Our latest event roundups on the site.</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {recent.map((p) => (
                <li key={p.slug}>
                  <Link href={`/news/${p.slug}`} className="card-hover block h-full p-5">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">{formatDate(p.date)}</span>
                    <span className="mt-2 block font-bold leading-snug text-ink">{p.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{p.dek}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm">
              <Link href="/this-weekend" className="font-semibold text-sun hover:text-sun-deep">
                See what is on this weekend →
              </Link>
            </p>
          </section>
        )}

        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-heading text-lg">Rather not use email?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Add our events to your calendar app from <Link href="/events" className="font-semibold text-sun hover:text-sun-deep">the events page</Link>, or
              follow the <Link href="/feed.xml" className="font-semibold text-sun hover:text-sun-deep">news feed</Link>.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="font-heading text-lg">Own a local business?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              A featured business can add a short, labeled mention to the Weekend Drop during its featured month.{' '}
              <Link href="/featured" className="font-semibold text-sun hover:text-sun-deep">How featured spots work</Link>.
            </p>
          </div>
        </section>
        <p className="mt-8 text-xs text-ink-faint">
          Sign-ups go to our newsletter provider, beehiiv. See our <Link href="/privacy" className="underline underline-offset-4">privacy page</Link>.
        </p>
      </div>
    </>
  );
}
