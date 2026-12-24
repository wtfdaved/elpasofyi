/**
 * Paid sponsor cards on /eat and /do (the $49-a-month featured spot, see /featured).
 *
 * A card shows only while today, in El Paso time (America/Denver), falls inside
 * an entry's paid range, start and end dates included. When no entry is live,
 * the page shows a small "Your business here" card that links to /featured instead.
 *
 * Sponsors are labeled "Sponsored" and sit apart from the editorial lists.
 * Paying never adds a place to the lists or moves it up them.
 *
 * Add an entry only after the business has paid for those dates. Example:
 *   {
 *     name: 'Example Coffee Co.',
 *     blurb: 'Roasting in Sunset Heights since 2019. Try the cafe de olla.',
 *     href: 'https://example.com',
 *     page: 'eat',
 *     start: '2027-01-01',
 *     end: '2027-01-31',
 *   },
 */

export type SponsorPage = 'eat' | 'do';

export interface Sponsor {
  /** Business name, as it should appear on the card. */
  name: string;
  /** One or two lines in the business's own words. No hours or prices. */
  blurb: string;
  /** The business's website, menu or Instagram (https). */
  href: string;
  /** Which page the card shows on. */
  page: SponsorPage;
  /** First paid day, YYYY-MM-DD, El Paso time. */
  start: string;
  /** Last paid day, YYYY-MM-DD, El Paso time. */
  end: string;
  /** Optional label for the link. Defaults to "Visit <name>". */
  linkLabel?: string;
}

export const SPONSORS: Sponsor[] = [];

/** Today's date in El Paso, as YYYY-MM-DD. */
export function elPasoToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
}

/** The sponsor whose paid range includes today for this page, if any. One per page at a time. */
export function liveSponsor(page: SponsorPage, now: Date = new Date()): Sponsor | undefined {
  const today = elPasoToday(now);
  return SPONSORS.find((s) => s.page === page && s.start <= today && today <= s.end);
}
