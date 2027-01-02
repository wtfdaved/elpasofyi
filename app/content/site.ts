/**
 * Site-wide constants. One place to change the name, the pitch and the nav.
 */

export const SITE = {
  name: 'elpaso.fyi',
  domain: 'elpaso.fyi',
  url: 'https://elpaso.fyi',
  tagline: 'The Sun City, on purpose.',
  description:
    'An independent guide to El Paso, Texas — where to eat and drink, what to do, what is going on around town, and how the neighborhoods actually fit together.',
  email: 'hello@elpaso.fyi',
  /**
   * The Weekend Drop's own signup page on beehiiv. The form on the homepage sends
   * signups through the beehiiv API; if that ever fails, visitors get this link instead
   * so a signup is never lost.
   */
  newsletterSignupUrl: 'https://elpasofyi.beehiiv.com/subscribe',
  social: {
    instagram: 'https://www.instagram.com/elpaso.fyi',
    tiktok: 'https://www.tiktok.com/@elpaso.fyi',
  },
  /**
   * Visitor tracking. Leave a value empty to turn that service off.
   * gtmId: the Google Tag Manager container, like GTM-XXXXXXX. Google Analytics runs
   *   through it when the container has a Google Analytics tag.
   * gaMeasurementId: a Google Analytics 4 web stream ID, like G-XXXXXXXXXX, if one is
   *   ever loaded directly instead of through Tag Manager.
   * googleSiteVerification: the content value of Search Console's HTML-tag method.
   */
  tracking: {
    gtmId: '',
    gaMeasurementId: 'G-38Y1BJER5R',
    googleSiteVerification: 'wCigvL6X9K2tXwysHGCK5V7EeChAH-DMhCGmuPNzEEQ',
  },
  /**
   * Google AdSense, the same publisher account as webdesks.app. client loads the
   * AdSense tag on every page (and public/ads.txt names the same publisher), so
   * Google can check the site and, once approved, run Auto ads. Each slot is the
   * numeric ID of a display ad unit made in AdSense after approval; an empty slot
   * draws nothing, so the page shows no empty boxes before then. Leave client
   * empty to turn AdSense off everywhere. Never load it on a page about cannabis
   * or dispensaries (AdSense policy).
   */
  adsense: {
    client: 'ca-pub-8626644983261966',
    slots: {
      /** Inside guides, after the intro and again before the end. */
      guide: '',
      /** News stories, after the story. */
      news: '',
      /** Best of El Paso lists, between the list and the links under it. */
      list: '',
    },
  },
  /**
   * Stay22 affiliate account. aid tags our hotel links; lmaId turns on their
   * LetMeAllez script, which credits outbound links to booking sites. Leave a
   * value empty to turn it off.
   */
  stay22: {
    aid: 'elpasofyi',
    lmaId: '6b26dabe3af9d25955849963',
    /** The live price map David made in his Stay22 account (Dec 23, 2026). Empty turns it off. */
    mapId: '6b2c2b8232ce246bbb193820',
  },
  /**
   * Viator Partner Program. pid and mcid tag our tour links so a booking is
   * credited to us. Taken from the account's own short link on Dec 22, 2026.
   * Leave pid empty to turn the links off.
   */
  viator: {
    pid: 'P00339796',
    mcid: '42383',
  },
  /** The printable El Paso Visitor Guide on Gumroad ($5). Checked Dec 22, 2026. */
  visitorGuideUrl: 'https://webdeskster.gumroad.com/l/qmvein',
  /** Last date the editors swept the listings end to end. */
  lastReviewed: '2026-09-21',
} as const;

export const NAV: { label: string; href: string; blurb: string }[] = [
  { label: 'Plan a Trip', href: '/plan', blurb: 'A day-by-day plan in a minute' },
  { label: 'Eat & Drink', href: '/eat', blurb: 'Tex-Mex, tacos, bars, breweries, coffee' },
  { label: 'Things to Do', href: '/do', blurb: 'Mountains, missions, museums, ballgames' },
  { label: 'Best of El Paso', href: '/best', blurb: 'Best tacos, brunch, bars, free things' },
  { label: 'Today', href: '/today', blurb: 'Weather, border waits and what is on' },
  { label: 'Where to Stay', href: '/stay', blurb: 'Downtown hotels worth booking' },
  { label: 'This Weekend', href: '/this-weekend', blurb: 'What is on, Friday to Sunday' },
  { label: 'Events', href: '/events', blurb: 'The annual calendar, month by month' },
  { label: 'Sports', href: '/sports', blurb: 'Chihuahuas, UTEP, Locomotive and home dates' },
  { label: 'Venue Guide', href: '/venues', blurb: 'Bag rules, parking and tickets' },
  { label: 'News', href: '/news', blurb: 'Dispatches on what is going on' },
  { label: 'Guides', href: '/guides', blurb: 'Itineraries, plus basics for new arrivals' },
  { label: 'Neighborhoods', href: '/neighborhoods', blurb: 'Block by block' },
  { label: 'Map', href: '/map', blurb: 'Mapped places, plus directions to the rest' },
  { label: 'Weather', href: '/weather', blurb: 'This week, and the best time to visit' },
];

/** The short list in the desktop header; everything in NAV is still in the menu. */
export const HEADER_NAV = ['/this-weekend', '/eat', '/do', '/stay', '/plan', '/news', '/map'];

/**
 * The footer, kept short on purpose: five links a group, then one row of legal links.
 * Everything else is in the menu, in search, or linked from the page it belongs to
 * (the quiz and the neighborhood match from Neighborhoods, sunset times from Today,
 * the free badge from Get a featured spot). Before adding a link here, check whether
 * it belongs on one of those pages instead. Keep Contact, Privacy and Terms: ad
 * networks look for them on every page.
 */
export const FOOTER_NAV: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Eat & Drink', href: '/eat' },
      { label: 'Things to Do', href: '/do' },
      { label: 'Where to Stay', href: '/stay' },
      { label: 'Neighborhoods', href: '/neighborhoods' },
      { label: 'Guides', href: '/guides' },
    ],
  },
  {
    title: 'Plan',
    links: [
      { label: 'Plan a Trip', href: '/plan' },
      { label: 'This Weekend', href: '/this-weekend' },
      { label: 'Events', href: '/events' },
      { label: 'News', href: '/news' },
      { label: 'El Paso FAQ', href: '/faq' },
    ],
  },
  {
    title: 'About us',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Submit an event or place', href: '/submit' },
      { label: 'Partner with us', href: '/partner' },
      { label: 'Get a featured spot', href: '/featured' },
    ],
  },
];

export const FOOTER_LEGAL: { label: string; href: string }[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];

/** Working local newsrooms, for readers who need the actual breaking story. */
export const NEWS_SOURCES: { name: string; url: string; note: string }[] = [
  { name: 'El Paso Matters', url: 'https://elpasomatters.org', note: 'Nonprofit newsroom — city hall, the border, county government' },
  { name: 'El Paso Times', url: 'https://www.elpasotimes.com', note: 'The daily paper of record since 1881' },
  { name: 'KTSM 9', url: 'https://www.ktsm.com', note: 'NBC affiliate — breaking news and weather' },
  { name: 'KVIA 7', url: 'https://kvia.com', note: 'ABC affiliate — traffic, closures, borderland coverage' },
  { name: 'KFOX14', url: 'https://kfoxtv.com', note: 'FOX affiliate — local news and investigations' },
  { name: 'City of El Paso Newsroom', url: 'https://www.elpasotexas.gov/news', note: 'Official releases, road closures, city council' },
  { name: 'Visit El Paso Events', url: 'https://visitelpaso.com/events', note: 'The CVB calendar — large-venue and downtown events' },
  { name: 'El Paso Live', url: 'https://www.elpasolive.com', note: 'Plaza Theatre, Abraham Chavez, the Convention Center' },
];
