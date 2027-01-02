import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SubmitForm from '../components/SubmitForm';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Submit an Event or a Place',
  description:
    'Tell elpaso.fyi about an El Paso event, a place we are missing, an opening or closing, or a correction. Every tip is checked before it goes on the site.',
  alternates: { canonical: '/submit' },
};

export default function SubmitPage() {
  return (
    <div className="container-custom py-12 sm:py-16">
      <Breadcrumbs items={[{ label: 'Submit an event or place' }]} />
      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Tips welcome</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">Tell us what is happening</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            Events, new places, openings, closings and corrections. We check every tip at its source before it
            goes on the site, and listings are free.
          </p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed text-ink-soft">
            <li>
              <strong className="text-ink">How it works:</strong> fill this in and it opens an email to{' '}
              {SITE.email} with everything ready. Nothing is sent or saved until you press send in your own mail app.
            </li>
            <li>
              <strong className="text-ink">What we add:</strong> things a visitor or a local would actually go to,
              with a date and a place we can confirm.
            </li>
            <li>
              <strong className="text-ink">Inviting us to something?</strong> See{' '}
              <Link href="/partner" className="font-semibold text-sun underline underline-offset-4">
                how to send an invite
              </Link>
              .
            </li>
          </ul>
          <div className="mt-8 rounded-xl2 bg-sand-deep p-6">
            <h2 className="text-xl">Want to be seen first?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Businesses can put a clearly labeled sponsor card in Eat, Do or Guides for $49 a month per section, kept apart from the free listings.
            </p>
            <Link href="/featured" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal hover:text-teal-deep">
              How featured spots work <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="rounded-xl2 border border-sand-line bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
          <SubmitForm />
        </div>
      </div>
    </div>
  );
}
