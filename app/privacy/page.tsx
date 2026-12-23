import type { Metadata } from 'next';
import PageHero from '../components/PageHero';
import Prose from '../components/Prose';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What elpaso.fyi collects, what it does not, and who processes it.',
  alternates: { canonical: '/privacy' },
};

const UPDATED = 'December 22, 2026';

const BODY = [
  `${SITE.name} is a reading site. You can browse every page here without giving us anything, and we do not ask you to create an account.`,
  '## What we collect',
  '- **Your email address, only if you subscribe** to The Weekend Drop newsletter. It is passed to our newsletter provider and used to send you that newsletter.',
  '- **Anything you choose to email us** — a correction, a tip, a listing request. We keep it long enough to act on it.',
  '- **Aggregate, privacy-friendly analytics** about page visits, through Vercel Analytics. These are counts of page views and referrers, not profiles of individuals.',
  '- **Google Analytics**, which uses cookies to count visits and see how readers find and move through the site. We use it for traffic reports only, not for advertising. You can block it with your browser\u2019s cookie settings or Google\u2019s opt-out add-on.',
  '- **Google Search Console**, which reports how the site shows up in Google search. It does not run in your browser.',
  '- **Stay22**, which runs our booking links for hotels and rental cars. When you click one, or a link to a booking site anywhere on elpaso.fyi, Stay22 sends you to the booking site and records the click so a booking can be credited to us. Stay22 loads a script on our pages for this and may use cookies.',
  '- **Viator**, which runs the tour links on our pages. Each Viator link carries our partner ID so a booking can be credited to us. Viator sees that you came from us once you are on its site, under its own privacy policy, and may set its own cookies there. Nothing from Viator runs on our pages.',
  '- **Expedia and Vrbo** (Expedia Group), which run the hotel and vacation rental links marked “See it on Expedia” or “See it on Vrbo.” Each link carries our creator ID so a booking can be credited to us. Expedia Group sees that you came from us once you are on its site, under its own privacy policy, and may set its own cookies there. Nothing from Expedia or Vrbo runs on our pages.',
  '- **Saved trips.** When you tap the heart to save a place, the list is kept in your own browser\u2019s storage. It is never sent to us, and clearing your browser data removes it.',
  '## What we do not do',
  '- We do not sell or rent your information.',
  '- We do not show display ads or run third-party ad networks on this site. Stay22, Viator, Expedia and Vrbo, above, only credit bookings made through our links.',
  '- We do not require personal information to read anything here.',
  '## Third parties',
  'Four services see data on our behalf: our newsletter provider, which stores subscriber email addresses and handles delivery; our hosting provider, which serves the site and reports aggregate traffic; Google, which runs Google Analytics; and Stay22, which handles clicks on our booking links. Each has its own privacy policy.',
  '## Your choices',
  'Every newsletter we send includes an unsubscribe link, and unsubscribing removes you from the list. You can also email us to be removed, to ask what we hold about you, or to have it deleted.',
  '## Children',
  'This site is not directed at children under 13, and we do not knowingly collect information from them.',
  '## Links off the site',
  'We link to restaurants, parks, venues, newsrooms and organizers. Once you follow one of those links you are on their site, under their policies, not ours.',
  '## Changes',
  'If this policy changes in a way that matters, we will update the date at the top of this page.',
  `## Contact`,
  `Questions about any of this: ${SITE.email}.`,
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" dek={`Last updated ${UPDATED}.`} />
      <div className="container-custom py-14">
        <Prose body={BODY} />
      </div>
    </>
  );
}
