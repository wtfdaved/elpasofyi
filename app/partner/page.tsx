import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '../components/Breadcrumbs';
import PageHero from '../components/PageHero';
import { SITE } from '../content/site';

const TITLE = 'Send us your event or invite';
const DESCRIPTION =
  'Running an event, opening or tasting in El Paso? Send it to elpaso.fyi. Listings are free, media invites are welcome, and paid spots are always labeled.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/partner' },
  openGraph: {
    title: `${TITLE} | elpaso.fyi`,
    description: DESCRIPTION,
    url: `${SITE.url}/partner`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: `${TITLE} | elpaso.fyi`, description: DESCRIPTION, images: ['/og-image.svg'] },
};

const link = 'mt-4 inline-block text-sm font-semibold text-sun hover:text-sun-deep';
const body = 'mt-2 leading-relaxed text-ink-soft';

function EmailLink() {
  return (
    <a href={`mailto:${SITE.email}`} className="font-semibold text-sun underline underline-offset-4">
      {SITE.email}
    </a>
  );
}

/** How venues and businesses reach us. David approved this text on Jan 1, 2027. */
export default function PartnerPage() {
  return (
    <>
      <PageHero
        eyebrow="For venues, organizers and businesses"
        title="Running something in El Paso? Tell us."
        dek={`${SITE.name} is an independent guide to where to eat, what to do and what is happening around El Paso. Here is how to send us an event, an invite or a question about your business.`}
      />
      <div className="container-custom py-12 sm:py-14">
        <Breadcrumbs items={[{ label: 'Events, invites and partners' }]} className="mb-8" />
        <div className="max-w-prose space-y-5">
          <section className="card p-6">
            <h2 className="font-heading text-xl">Send us your event</h2>
            <p className={body}>
              Tell us about events, openings, closings and new places on our submit page. Listings are free, and we check
              every tip at its source before it goes on the site. Include the date, time, place, cost and a link where we
              can check it.
            </p>
            <Link href="/submit" className={link}>
              Submit an event or place →
            </Link>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl">Invite us</h2>
            <p className={body}>
              We welcome invites to openings, previews, tastings and press nights. Email <EmailLink /> with the date, time,
              address and whether a guest can come. An invite does not guarantee coverage or a good write-up.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl">When something is free for us</h2>
            <p className={body}>
              If someone gives us a meal, ticket or experience, we say so at the top of the story or post and name who
              provided it. Free things never buy a good review, a place on our lists or a spot on the Readers&apos; Choice
              ballot.
            </p>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl">Featured spots</h2>
            <p className={body}>
              A featured spot is a card labeled Sponsored in Eat, Do or Guides. It costs $49 a month per section and sits
              apart from our free listings. Paying never changes those lists.
            </p>
            <Link href="/featured" className={link}>
              How featured spots work →
            </Link>
          </section>

          <section className="card p-6">
            <h2 className="font-heading text-xl">Anything else</h2>
            <p className={body}>
              Questions and corrections go to <EmailLink />. Corrections are always free.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
