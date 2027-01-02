import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Contact elpaso.fyi',
  description:
    'How to reach the elpaso.fyi editors in El Paso, Texas: corrections, tips, events and places to add, sponsor spots and privacy requests.',
  alternates: { canonical: '/contact' },
};

const WAYS: { title: string; body: string; href: string; label: string }[] = [
  {
    title: 'A correction',
    body: 'A wrong address, a place that closed, an event that moved. Tell us what and where, and we fix it and label the fix.',
    href: `mailto:${SITE.email}?subject=Correction`,
    label: 'Email a correction',
  },
  {
    title: 'An event or a place we missed',
    body: 'Send the name, the address or venue, the date if it is an event, and a link where we can check it.',
    href: '/submit',
    label: 'Submit an event or place',
  },
  {
    title: 'An invite to an opening or tasting',
    body: 'How to invite us to openings, previews, tastings and press nights, and what we say when something is free.',
    href: '/partner',
    label: 'How to invite us',
  },
  {
    title: 'A featured spot for your business',
    body: 'A labeled sponsor card in Eat, Do or Guides, $49 a month per section, kept apart from our free listings.',
    href: '/featured',
    label: 'How featured spots work',
  },
  {
    title: 'Your information',
    body: 'Ask what we hold about you, or have it corrected or deleted. We answer within 45 days.',
    href: '/privacy',
    label: 'Read the Privacy Policy',
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Get in touch"
        dek={`${SITE.name} is written by its editors in El Paso. Email is the fastest way to reach us.`}
      />
      <div className="container-custom py-12 sm:py-14">
        <Breadcrumbs items={[{ label: 'Contact' }]} className="mb-8" />
        <div className="card max-w-prose p-6">
          <p className="flex items-center gap-2 text-sun">
            <Mail aria-hidden className="h-4 w-4" />
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.22em]">Email</span>
          </p>
          <a href={`mailto:${SITE.email}`} className="mt-3 block font-heading text-xl text-ink hover:text-sun">
            {SITE.email}
          </a>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            You can also find us on{' '}
            <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-sun underline underline-offset-4">
              Instagram
            </a>
            .
          </p>
        </div>

        <ul className="mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
          {WAYS.map((w) => (
            <li key={w.title} className="card p-6">
              <h2 className="font-heading text-lg">{w.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{w.body}</p>
              {w.href.startsWith('mailto:') ? (
                <a href={w.href} className="mt-3 inline-block text-sm font-semibold text-sun hover:text-sun-deep">
                  {w.label} →
                </a>
              ) : (
                <Link href={w.href} className="mt-3 inline-block text-sm font-semibold text-sun hover:text-sun-deep">
                  {w.label} →
                </Link>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-10 max-w-prose text-sm leading-relaxed text-ink-soft">
          Not affiliated with the City of El Paso. For city services, call 311. More about who we are and how we choose
          what goes on the site is on our{' '}
          <Link href="/about" className="font-semibold text-sun underline underline-offset-4">
            About page
          </Link>
          .
        </p>
      </div>
    </>
  );
}
