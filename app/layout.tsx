import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';
import './fonts.css';
import './globals.css';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import CookieChoices from './components/CookieChoices';
import { CONSENT_KEY, EUROPE_TZ } from './lib/consent';
import { SITE } from './content/site';


export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'elpaso.fyi — The independent guide to El Paso, Texas',
    template: '%s | elpaso.fyi',
  },
  description: SITE.description,
  keywords: [
    'El Paso',
    'El Paso Texas',
    'things to do in El Paso',
    'El Paso restaurants',
    'El Paso bars',
    'El Paso events',
    'Sun City',
    'Franklin Mountains',
    'El Paso neighborhoods',
    'El Paso news',
  ],
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  openGraph: {
    title: 'elpaso.fyi — The independent guide to El Paso, Texas',
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'elpaso.fyi — The independent guide to El Paso, Texas',
    description: SITE.description,
    images: ['/og-image.svg'],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
  appleWebApp: { capable: true, title: 'elpaso.fyi', statusBarStyle: 'default' },
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': [{ url: '/feed.xml', title: 'The Dispatch — elpaso.fyi' }] },
  },
  ...(SITE.adsense.client ? { other: { 'google-adsense-account': SITE.adsense.client } } : {}),
  ...(SITE.tracking.googleSiteVerification
    ? { verification: { google: SITE.tracking.googleSiteVerification } }
    : {}),
};

const GA_ID = SITE.tracking.gaMeasurementId;
const GTM_ID = SITE.tracking.gtmId;
const LMA_ID = SITE.stay22.lmaId;

/**
 * Google Consent Mode v2, set in <head> before Analytics or AdSense load.
 *
 * - EEA, UK and Switzerland: Analytics and ad cookies start off. Analytics
 *   waits for a yes in our cookie banner (components/CookieChoices.tsx). Ads
 *   there need Google's own certified consent message, which AdSense shows by
 *   itself once it is turned on in AdSense > Privacy & messaging; until then
 *   Google shows only limited, non-personalised ads.
 * - Everywhere else: on by default. "Decline" in Cookie choices turns Analytics
 *   and ad cookies off, and a browser that sends Global Privacy Control gets
 *   non-personalised ads only (Texas and other state privacy laws).
 */
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
];
const ADSENSE_CLIENT = SITE.adsense.client as string;

const CONSENT_HEAD = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)}, wait_for_update: 500 });
gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
try { var c = localStorage.getItem('${CONSENT_KEY}');
  if (c === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' });
  if (c === 'denied') gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
} catch (e) {}
try { if (navigator.globalPrivacyControl === true) {
  gtag('consent', 'update', { ad_user_data: 'denied', ad_personalization: 'denied' });
  (window.adsbygoogle = window.adsbygoogle || []).requestNonPersonalizedAds = 1;
} } catch (e) {}`;

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.url,
  description: SITE.description,
  email: SITE.email,
  sameAs: [SITE.social.instagram, SITE.social.tiktok],
  areaServed: {
    '@type': 'City',
    name: 'El Paso',
    address: { '@type': 'PostalAddress', addressLocality: 'El Paso', addressRegion: 'TX', addressCountry: 'US' },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Impact's site check reads this exact tag (name + value), as Impact gave it. */}
        {SITE.tracking.impactSiteVerification && (
          <meta name="impact-site-verification" {...({ value: SITE.tracking.impactSiteVerification } as Record<string, string>)} />
        )}
        {/* The site's font ships with the site (app/fonts.css), so builds never download it. */}
        <link rel="preload" href="/fonts/plus-jakarta-sans-latin-v1.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* Consent defaults first, so Analytics and AdSense both start with the right choice. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_HEAD }} />
        {/* defer, not async: React would hoist an async tag above the consent defaults,
            while a deferred one always runs after them. */}
        {ADSENSE_CLIENT && (
          <script
            defer
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="flex min-h-screen flex-col bg-sand font-sans text-ink">
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <CookieChoices />
        {/* Vercel's own analytics only works on Vercel; Google Analytics below runs on both hosts. */}
        {process.env.VERCEL ? <Analytics /> : null}
        {GTM_ID && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        )}
        {LMA_ID && (
          <Script id="stay22-lma" strategy="afterInteractive">
            {`// Stay22 sets cookies to credit bookings, so in Europe it waits for a yes in
// the cookie banner, which calls window.epfyiLoadStay22 (CookieChoices.tsx).
window.epfyiLoadStay22 = function () {
  if (window.__epfyiStay22) return;
  window.__epfyiStay22 = true;
(function (s, t, a, y, twenty, two) {
  s.Stay22 = s.Stay22 || {};
  // Leave our own Expedia and Vrbo creator links alone: LMA re-wrapped them,
  // which broke every Vrbo link (404) and swapped out our affiliate tracking.
  s.Stay22.params = { lmaID: '${LMA_ID}', excludes: ['expedia', 'vrbo'] };
  twenty = t.createElement(a);
  two = t.getElementsByTagName(a)[0];
  twenty.async = 1;
  twenty.src = y;
  two.parentNode.insertBefore(twenty, two);
})(window, document, 'script', 'https://lma.stay22.com/letmeallez.js');
};
(function () {
  var c = null, eu = false;
  try { c = localStorage.getItem('${CONSENT_KEY}'); } catch (e) {}
  try { eu = new RegExp(${JSON.stringify(EUROPE_TZ)}).test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) {}
  if (c === 'denied' || (eu && c !== 'granted')) return;
  window.epfyiLoadStay22();
})();`}
          </Script>
        )}
      </body>
    </html>
  );
}
