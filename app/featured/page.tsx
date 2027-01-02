import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import PageHero from '../components/PageHero';
import { SITE } from '../content/site';
import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';

const TITLE = 'Get a featured spot on elpaso.fyi';
const DESCRIPTION =
  'El Paso restaurants, shops and attractions can put a clearly labeled sponsor card in the Eat, Do or Guides section of elpaso.fyi. It is $49 a month per section. Here is what it includes and how to ask.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/featured' },
  openGraph: {
    title: `${TITLE} | elpaso.fyi`,
    description: DESCRIPTION,
    url: `${SITE.url}/featured`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: `${TITLE} | elpaso.fyi`, description: DESCRIPTION, images: ['/og-image.svg'] },
};

const SUBJECT = encodeURIComponent('Featured spot on elpaso.fyi');
const BODY = encodeURIComponent(
  'Business name:\nAddress:\nWebsite or Instagram:\nSection (Eat, Do or Guides):\nMonth you want to start:\nAnything you want readers to know:\n',
);

const INCLUDES = [
  {
    title: 'A sponsor card in your section',
    body: 'Your business sits in its own card for a full calendar month: above the list on the Eat page or the Do page, or in every English-language guide article, whichever fits you. The guides directory page itself has no paid spot.',
  },
  {
    title: 'Your own words and link',
    body: 'A short line about what you do and a link to your website, menu or Instagram.',
  },
  {
    title: 'Clearly labeled',
    body: 'The card is labeled Sponsored and kept apart from the list, so readers know it is a paid spot. That label is what keeps readers trusting the rest of the guide, and your card with it.',
  },
];

const RULES = [
  'Featured spots are for El Paso area businesses that are open and that we can confirm at their address.',
  'Paying never changes the editorial list. There are no paid rankings: places on the Eat and Do lists, in our guides and on the Best of El Paso lists are there because we would send a friend there, and a featured business that is not on the list does not get added or moved up because it paid.',
  'We do not print hours or prices in a featured card, for the same reason we leave them off every listing: they change.',
  'One featured business per section at a time, so the spot stays worth having.',
  'The Best of El Paso lists never carry a featured spot. They are earned only.',
];

export default function FeaturedPage() {
  return (
    <>
      <PageHero
        eyebrow="For local businesses"
        title="Get a featured spot"
        dek={`Put your business in front of locals and visitors as they browse ${PLACES.length} places to eat, ${THINGS.length} things to do and our guides.`}
      />

      <div className="container-custom py-14">
        <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div className="max-w-prose">
            <h2 className="text-2xl">What a featured spot includes</h2>
            <div className="mt-6 space-y-5">
              {INCLUDES.map((item) => (
                <div key={item.title} className="card p-6">
                  <h3 className="font-heading text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-12 text-2xl">The ground rules</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-ink-soft">
              {RULES.map((rule) => (
                <li key={rule} className="leading-relaxed">{rule}</li>
              ))}
            </ul>

            <h2 className="mt-12 text-2xl">Add the Weekend Drop</h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              The Weekend Drop is our free email of El Paso weekend picks, coming soon. Once it starts, a
              featured business can add a short mention in it during its featured month. Ask about it in the same
              email and we will quote the two together.
            </p>

            <h2 className="mt-12 text-2xl">How to ask</h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              A featured spot is <strong>$49 a month</strong>. Email us with your business name, address,
              the section you want (Eat, Do or Guides) and the month you want to start. We will reply with the open months
              and what we need from you. Nothing is charged until you say yes.
            </p>
            <a
              href={`mailto:${SITE.email}?subject=${SUBJECT}&body=${BODY}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3 font-semibold text-white hover:opacity-90"
            >
              <Mail className="h-4 w-4" />
              Ask about a featured spot
            </a>
            <p className="mt-6 text-sm text-ink-soft">
              Just want your free listing fixed or added? That is always free:{' '}
              <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
                {SITE.email}
              </a>
              . See how we choose places on the <Link href="/about" className="text-sun underline underline-offset-4">About page</Link>,
              or <Link href="/partner" className="text-sun underline underline-offset-4">how to send us an event or invite</Link>.
              Already listed? <Link href="/badge" className="text-sun underline underline-offset-4">Get your free badge</Link>.
            </p>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Price</p>
              <p className="mt-2 font-heading text-3xl text-ink">$49<span className="text-base text-ink-soft"> / month</span></p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">Per section. One business per section at a time, for a full calendar month.</p>
            </div>
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Where it shows</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/eat" className="text-ink-soft hover:text-sun">Eat: restaurants, bakeries and bars</Link>
                </li>
                <li>
                  <Link href="/do" className="text-ink-soft hover:text-sun">Do: trails, museums and things to see</Link>
                </li>
                <li>
                  <Link href="/guides" className="text-ink-soft hover:text-sun">Guides: every English-language guide article</Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
