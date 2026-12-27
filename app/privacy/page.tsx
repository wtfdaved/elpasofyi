import type { Metadata } from 'next';
import PageHero from '../components/PageHero';
import Prose from '../components/Prose';
import { CookieChoicesButton } from '../components/CookieChoices';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What elpaso.fyi collects, the cookies it uses, how to change your cookie choices, and how to ask us to see or delete your information.',
  alternates: { canonical: '/privacy' },
};

const UPDATED = 'December 27, 2026';
const GA = SITE.tracking.gaMeasurementId;

const BODY = [
  `${SITE.name} is a reading site. You can browse every page here without giving us anything, and we do not ask you to create an account. This page explains the little we do collect, who handles it, and the choices you have.`,
  '## The short version',
  '- We do not show display ads, and we do not sell or share your information for advertising.',
  '- Google Analytics counts visits. In the EEA, the UK and Switzerland it sets no cookies unless you say yes, and anyone can turn it off with **Cookie choices** at the bottom of every page.',
  '- Some links to hotels, rentals and tours earn us a commission if you book through them. They are marked where they appear.',
  '## What we collect',
  '- **Your email address, only if you subscribe** to The Weekend Drop newsletter. It is passed to our newsletter provider, beehiiv, and used to send you that newsletter.',
  '- **Anything you choose to email us**, such as a correction, a tip or a listing request. We keep it long enough to act on it.',
  '- **Visit counts from Vercel Analytics**, our host\u2019s built-in analytics. It counts page views and referrers without cookies and without building profiles of individuals.',
  '- **Visit statistics from Google Analytics.** Analytics records which pages are viewed, how visitors arrived (for example from a search), the type of device and browser, and an approximate location such as the city. It uses the cookies listed below. Google Analytics 4 does not log or store full IP addresses. We use it for traffic reports only.',
  '- **Google Search Console**, which reports how the site shows up in Google search. It does not run in your browser.',
  '- **Saved trips.** When you tap the heart to save a place, the list is kept in your own browser\u2019s storage. It is never sent to us, and clearing your browser data removes it.',
  '- **Closest to me.** When you tap \u201cSort by closest to me\u201d on a list, your browser asks whether to share your location. If you allow it, the distances are worked out on the page itself. Your location is never sent to us or saved, and reloading the page forgets it.',
  '- **The newsletter box.** When you close the Weekend Drop box that appears as you read, or sign up, your browser keeps a note in its own storage (**epfyi-drop-box**) so the box stays away. It is never sent to us.',
  '- **Readers\u2019 Choice votes.** When you vote, your browser keeps a random ID in its own storage (**epfyi-rc-device**) so it gets one vote per category each day. It does not name you. We store your vote with that ID, and a scrambled code made from your network address that changes every day, so one network cannot flood a race. We never store the address itself, and both are deleted after 2 days. Vote totals are kept until the results are published.',
  '## Cookies {#cookies}',
  `- **_ga** and **_ga_${GA.replace(/^G-/, '')}**, set by Google Analytics to tell one visit from another and keep track of the current visit. They last up to 2 years.`,
  '- **Stay22**, which runs our hotel and rental car booking links, loads a script on our pages that records clicks on links to booking sites so a booking can be credited to us. It may set its own cookies. The live price map on the Where to Stay page is Stay22\u2019s own page, shown in a frame, and may set Stay22 cookies too.',
  '- **epfyi-consent** is kept in your browser\u2019s storage, not as a cookie, to remember your cookie choice.',
  'Our pages use Google Consent Mode. Visitors in the European Economic Area, the United Kingdom and Switzerland start with Analytics cookies turned off, and Stay22\u2019s script waits too, until you choose **Accept cookies**. Everywhere else they are on by default. Every page also tells Google not to use our Analytics data for advertising.',
  'You can change your choice at any time with **Cookie choices**, below and at the bottom of every page. You can also block cookies in your browser settings, or install [Google\u2019s Analytics opt-out browser add-on](https://tools.google.com/dlpage/gaoptout). Google explains [how Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites).',
  '## Booking and partner links',
  '- **Stay22** handles our hotel and rental car links, as described above.',
  '- **Viator** runs the tour links on our pages. Each Viator link carries our partner ID so a booking can be credited to us. Viator sees that you came from us once you are on its site, under its own privacy policy, and may set its own cookies there. Nothing from Viator runs on our pages.',
  '- **Expedia and Vrbo** (Expedia Group) run the hotel and vacation rental links marked \u201cSee it on Expedia\u201d or \u201cSee it on Vrbo.\u201d Each link carries our creator ID so a booking can be credited to us. Expedia Group sees that you came from us once you are on its site, under its own privacy policy. Nothing from Expedia or Vrbo runs on our pages.',
  'If you book through one of these links we may earn a commission, at no extra cost to you. It never changes which places we list or where they appear.',
  '## What we do not do',
  '- We do not sell or rent your information, or share it for targeted advertising.',
  '- We do not show display ads or run third-party ad networks on this site.',
  '- We do not require personal information to read anything here.',
  '## Services that see data on our behalf',
  'Our newsletter provider (beehiiv) stores subscriber email addresses and handles delivery. Upstash stores Readers\u2019 Choice votes as described above. Our hosting provider (Vercel) serves the site, processes the IP address and browser details of each request to deliver pages and keep them secure, and reports aggregate traffic. Google runs Google Analytics. Stay22 handles clicks on our booking links. To draw some pages, your browser also loads map tiles from OpenStreetMap and fonts and photos served by our host. Each of these services has its own privacy policy.',
  '## Your choices and rights',
  '- **Newsletter:** every issue of The Weekend Drop has an unsubscribe link, and unsubscribing removes you from the list.',
  `- **See, correct or delete:** email ${SITE.email} to ask what we hold about you, to fix it, or to have it deleted. We answer within 45 days.`,
  '- **Texas and other U.S. states:** residents of Texas and of other states with privacy laws can ask to see, correct, delete or get a copy of their personal data, and to opt out of its sale, targeted advertising and profiling. We do none of those three. If we turn down a request, you can appeal by replying to our answer, and we will reply to the appeal within 60 days. If you are not satisfied with the appeal, Texas residents can contact the [Texas Attorney General](https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint).',
  '- **Global Privacy Control:** if your browser sends this signal, we treat it as a request to opt out of sale and targeted advertising, which we do not do in any case.',
  '- **EEA, UK and Switzerland:** we rely on your consent for Analytics and Stay22 cookies and for the newsletter, and on our legitimate interest in running a secure site for server logs. You also have the right to object, to restrict processing, and to complain to your local data protection authority. Some of our providers process data in the United States.',
  '## Children',
  'This site is not directed at children under 13, and we do not knowingly collect information from them.',
  '## How long we keep things',
  '- Newsletter addresses: until you unsubscribe.',
  '- Emails you send us: as long as we need them to act on what you asked, and no more than 24 months.',
  '- Readers\u2019 Choice: the browser ID and scrambled network code for 2 days; vote totals until the results are published.',
  '- Google Analytics: no longer than 14 months, the most a standard Analytics property keeps visit-level data.',
  '## Links off the site',
  'We link to restaurants, parks, venues, newsrooms and organizers. Once you follow one of those links you are on their site, under their policies, not ours.',
  '## Changes',
  'If this policy changes in a way that matters, we will update the date at the top of this page.',
  '## Contact',
  `Questions about any of this: ${SITE.email}.`,
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" dek={`Last updated ${UPDATED}.`} />
      <div className="container-custom py-14">
        <Prose body={BODY} />
        <p className="mt-8 max-w-prose">
          <CookieChoicesButton className="btn-secondary min-h-[44px]" />
        </p>
      </div>
    </>
  );
}
