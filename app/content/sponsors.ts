/**
 * Paid sponsor cards on /eat, /do and every guide page (the $49-a-month featured
 * spot, see /featured). One sponsor per section at a time. The Best of El Paso
 * lists never carry one: David, Dec 28, 2026, so those lists stay purely earned.
 *
 * A card shows only while today, in El Paso time (America/Denver), falls inside
 * an entry's paid range, start and end dates included. When no entry is live,
 * the page shows a small "Your business here" card that links to /featured instead.
 *
 * Sponsors are labeled "Sponsored" and sit apart from the editorial lists.
 * Paying never adds a place to the lists or moves it up them.
 *
 * Safety checks. A card shows only when its entry passes every check below;
 * otherwise the page keeps the house card (run `npm test` to see what failed):
 *   - name and blurb are not blank, and page is 'eat', 'do' or 'guides'
 *   - href is a working https link to a real web address
 *   - start and end are real dates, start is the 1st of a month and end is the
 *     last day of a month (the spot is sold by the full calendar month)
 *   - no other entry for the same page covers the same day (a doubled entry
 *     shows nothing on the days the two overlap, so nobody is shown by mistake)
 * The visitor's browser checks the date again when the page opens, so a cached
 * copy of the page can't show a card a day early or a day late.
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

/** eat: /eat. do: /do. guides: every English guide page. */
export type SponsorPage = 'eat' | 'do' | 'guides';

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

const PAGES: readonly SponsorPage[] = ['eat', 'do', 'guides'];

/** Today's date in El Paso, as YYYY-MM-DD. */
export function elPasoToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
}

/** True for a real calendar date written as YYYY-MM-DD (2027-02-30 is not one). */
export function isRealDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** True when the YYYY-MM-DD date is the last day of its month. */
function isLastDayOfMonth(value: string): boolean {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate() === d;
}

/** True for an https link to a real web address, with no login details in it. */
export function isGoodLink(value: unknown): boolean {
  if (typeof value !== 'string' || value.trim() !== value || value === '') return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '') return false;
  const host = url.hostname.toLowerCase();
  // A real web address has a dot and isn't a bare number like an IP address.
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*$/.test(host) && host !== 'localhost';
}

function blank(value: unknown): boolean {
  return typeof value !== 'string' || value.trim() === '';
}

/** What is wrong with one entry on its own, in plain words. Empty when it is fine. */
export function sponsorProblems(s: Sponsor): string[] {
  const problems: string[] = [];
  if (blank(s.name)) problems.push('name is blank');
  if (blank(s.blurb)) problems.push('blurb is blank');
  if (!PAGES.includes(s.page)) problems.push(`page must be 'eat', 'do' or 'guides'`);
  if (!isGoodLink(s.href)) problems.push('href is not a working https link');
  if (s.linkLabel !== undefined && blank(s.linkLabel)) problems.push('linkLabel is blank');
  const startOk = isRealDate(s.start);
  const endOk = isRealDate(s.end);
  if (!startOk) problems.push('start is not a real YYYY-MM-DD date');
  if (!endOk) problems.push('end is not a real YYYY-MM-DD date');
  if (startOk && endOk) {
    if (s.start > s.end) problems.push('end is before start');
    if (!s.start.endsWith('-01')) problems.push('start is not the 1st of a month');
    if (!isLastDayOfMonth(s.end)) problems.push('end is not the last day of a month');
  }
  return problems;
}

/** True when the entry's dates are real and its paid range includes this day. */
function coversDay(s: Sponsor, day: string): boolean {
  return isRealDate(s.start) && isRealDate(s.end) && s.start <= day && day <= s.end;
}

/**
 * The sponsor to show on a page on a given El Paso day, if any. One per page at a time:
 * when two entries for the page cover the same day, neither shows that day.
 */
export function pickSponsor(list: readonly Sponsor[], page: SponsorPage, day: string): Sponsor | undefined {
  const covering = list.filter((s) => s.page === page && coversDay(s, day));
  if (covering.length !== 1) return undefined;
  const [only] = covering;
  return sponsorProblems(only).length === 0 ? only : undefined;
}

/** The sponsor whose paid range includes today for this page, if any. */
export function liveSponsor(page: SponsorPage, now: Date = new Date(), list: readonly Sponsor[] = SPONSORS): Sponsor | undefined {
  return pickSponsor(list, page, elPasoToday(now));
}

/** Every problem in a list, including entries for the same page whose dates overlap. */
export function listProblems(list: readonly Sponsor[]): string[] {
  const problems: string[] = [];
  list.forEach((s, i) => {
    const label = `#${i + 1} ${blank(s.name) ? '(no name)' : s.name}`;
    for (const p of sponsorProblems(s)) problems.push(`${label}: ${p}`);
  });
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i];
      const b = list[j];
      if (a.page !== b.page) continue;
      if (![a.start, a.end, b.start, b.end].every(isRealDate)) continue;
      if (a.start <= b.end && b.start <= a.end) {
        problems.push(`#${i + 1} and #${j + 1} overlap on the ${a.page} page, so neither shows on the shared days`);
      }
    }
  }
  return problems;
}
