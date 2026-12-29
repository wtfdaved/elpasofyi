import { PLACES, type Place, type PlaceCategory } from './places';

/**
 * Readers' Choice: El Paso FYI readers vote for their favorite local places.
 *
 * Rules that keep it fair, and that the /vote page prints for readers:
 * - The ballot is the places already on our Eat list, so every nominee is a
 *   real, open place we have checked. Chains are left off: this is a vote on
 *   El Paso's own places.
 * - One vote per category per browser per day (El Paso time). People can come
 *   back tomorrow and vote again, which keeps the race moving.
 * - A cap per network per category per day, so one office or one phone script
 *   cannot flood a race, while a household on shared Wi-Fi can still all vote.
 * - Votes cannot be bought. Sponsors and featured businesses get no votes, no
 *   spot on the ballot and no help in the standings.
 *
 * Schedule (David, Dec 28, 2026): the Dec 28 to Jan 31 round is the January
 * edition. After that Readers' Choice runs monthly: a fresh ballot on the 1st of
 * each month, that month's winners named the first week of the next month, and
 * a December year-end final among the monthly winners (described on the page,
 * not built yet). The main categories stay the same, with one or two seasonal
 * ones rotating in.
 *
 * Each round keeps its votes under its own key in the store, so one month's
 * tallies are never touched by the next. The January edition keeps the key it
 * opened with ('2027'), so the votes already cast stay exactly where they are.
 *
 * The rounds and every rule live here so they can be changed in one place.
 */

/** The first voting day, El Paso time: the January edition opened early, on Dec 28. */
export const RC_FIRST_OPENS = '2026-12-28';

export interface RcRound {
  /** "2027-02" */
  id: string;
  /** Where this round's votes live in the store. Never change a round's key once it has opened. */
  key: string;
  /** "February" */
  month: string;
  year: number;
  /** "February edition" */
  label: string;
  /** First and last voting day, El Paso time, inclusive. */
  opens: string;
  closes: string;
  /** "the first week of March 2027". Shown on the page, not used in the code. */
  winnersWhen: string;
  /** The month the round after this one opens, "March". */
  nextMonth: string;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n: number) => String(n).padStart(2, '0');
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** The round for one calendar month (m is 1 to 12). */
function monthRound(y: number, m: number): RcRound {
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  const id = `${y}-${pad(m)}`;
  const january = id === '2027-01';
  return {
    id,
    key: january ? '2027' : id,
    month: MONTHS[m - 1],
    year: y,
    label: `${MONTHS[m - 1]} edition`,
    opens: january ? RC_FIRST_OPENS : `${id}-01`,
    closes: `${id}-${pad(lastDay(y, m))}`,
    winnersWhen: `the first week of ${MONTHS[nm - 1]} ${ny}`,
    nextMonth: MONTHS[nm - 1],
  };
}

/** The round voting is in on an El Paso date (YYYY-MM-DD); before opening day, the first round. */
export function rcRound(today: string): RcRound {
  if (today < '2027-02-01') return monthRound(2027, 1);
  const [y, m] = today.split('-').map(Number);
  return monthRound(y, m);
}

/** The first round, the January edition. */
export const RC_FIRST_ROUND = rcRound(RC_FIRST_OPENS);

/** Votes from one network for one category in one day. */
export const RC_NETWORK_CAP = 8;
/** A category's standings stay hidden until this many votes, so two early votes do not read as a result. */
export const RC_MIN_TO_SHOW = 25;
/** How many places the standings show. */
export const RC_SHOW_TOP = 5;

export interface RcCategory {
  slug: string;
  /** "Best tacos" */
  title: string;
  /** Short line under the title. */
  dek: string;
  /** Which places from the Eat list are on the ballot. */
  match: (p: Place) => boolean;
}

const isChain = (p: Place) => p.tags.some((t) => t.toLowerCase() === 'chain');
const inCat = (...cats: PlaceCategory[]) => (p: Place) => cats.includes(p.category);
const hasTag = (...words: string[]) => (p: Place) =>
  p.tags.some((t) => words.some((w) => t.toLowerCase().includes(w)));

export const RC_CATEGORIES: RcCategory[] = [
  { slug: 'tacos', title: 'Best tacos', dek: 'The taco you would drive across town for.', match: inCat('tacos') },
  { slug: 'mexican', title: 'Best Mexican & Tex-Mex', dek: 'Enchiladas, chile rellenos, the plate that tastes like home.', match: inCat('tex-mex') },
  {
    slug: 'breakfast',
    title: 'Best breakfast & brunch',
    dek: 'Burritos, chilaquiles, menudo or mimosas.',
    match: (p) => p.category === 'breakfast' || hasTag('breakfast', 'brunch')(p),
  },
  { slug: 'date-night', title: 'Best date night', dek: 'Where you book when it has to go right.', match: (p) => p.category === 'sit-down' || hasTag('date night', 'date-night')(p) },
  { slug: 'steak-bbq', title: 'Best barbecue & steak', dek: 'Brisket, ribeye and mesquite smoke.', match: inCat('bbq') },
  { slug: 'pizza', title: 'Best pizza & Italian', dek: 'Slices, pies and red sauce.', match: inCat('pizza') },
  { slug: 'asian', title: 'Best Asian food', dek: 'Pho, ramen, sushi, Korean and more.', match: inCat('asian') },
  { slug: 'world', title: 'Best Mediterranean & world food', dek: 'Flavors from farther away, made here.', match: inCat('world', 'seafood') },
  { slug: 'burgers', title: 'Best burger or sandwich', dek: 'Green chile on top, ideally.', match: inCat('burgers') },
  { slug: 'coffee', title: 'Best coffee shop', dek: 'Your morning cup or your laptop office.', match: inCat('coffee') },
  { slug: 'sweets', title: 'Best bakery & sweets', dek: 'Pan dulce, paletas, cakes and conchas.', match: inCat('bakery', 'sweets') },
  { slug: 'bar', title: 'Best bar', dek: 'Where the night starts, or ends.', match: inCat('bar') },
  { slug: 'brewery', title: 'Best brewery', dek: 'Pints brewed in the Borderland.', match: inCat('brewery') },
];

/** Places on one category's ballot, A to Z, so no nominee gets a better spot. */
export function nominees(cat: RcCategory, places: Place[] = PLACES): Place[] {
  return places
    .filter((p) => !isChain(p) && cat.match(p))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

/** Categories with a real race: at least three nominees. */
export const RC_LIVE = RC_CATEGORIES.filter((c) => nominees(c).length >= 3);

export function rcCategory(slug: string): RcCategory | undefined {
  return RC_LIVE.find((c) => c.slug === slug);
}

/** The categories a place is on the ballot in. */
export function ballotsFor(placeSlug: string): RcCategory[] {
  return RC_LIVE.filter((c) => nominees(c).some((p) => p.slug === placeSlug));
}

export type RcPhase = 'before' | 'open' | 'closed';

/**
 * Where voting stands on an El Paso date (YYYY-MM-DD). Rounds follow each other
 * month after month, so once the first one opens there is always one open.
 * 'closed' stays for the day the monthly rounds end.
 */
export function rcPhase(today: string): RcPhase {
  if (today < RC_FIRST_OPENS) return 'before';
  return 'open';
}

/** Turn raw tallies into the standings readers see. Ties sort A to Z. */
export function standings(
  tally: Record<string, number>,
  cat: RcCategory,
  places: Place[] = PLACES,
): { total: number; rows: { slug: string; name: string; votes: number; share: number }[] } {
  const allowed = new Map(nominees(cat, places).map((p) => [p.slug, p.name]));
  const rows = Object.entries(tally)
    .filter(([slug, n]) => allowed.has(slug) && Number.isFinite(n) && n > 0)
    .map(([slug, votes]) => ({ slug, name: allowed.get(slug)!, votes, share: 0 }));
  const total = rows.reduce((s, r) => s + r.votes, 0);
  for (const r of rows) r.share = total ? Math.round((r.votes / total) * 100) : 0;
  rows.sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  return { total, rows };
}

/** Checks a vote request before it touches storage. Returns an error message, or null when it is fine. */
export function voteProblem(body: unknown, places: Place[] = PLACES): string | null {
  if (!body || typeof body !== 'object') return 'Bad request.';
  const b = body as Record<string, unknown>;
  if (typeof b.website === 'string' && b.website.trim() !== '') return 'Bad request.'; // honeypot
  if (typeof b.category !== 'string' || typeof b.place !== 'string' || typeof b.device !== 'string') return 'Bad request.';
  if (!/^[a-z0-9-]{8,64}$/.test(b.device)) return 'Bad request.';
  const cat = rcCategory(b.category);
  if (!cat) return 'That category is not on the ballot.';
  if (!nominees(cat, places).some((p) => p.slug === b.place)) return 'That place is not on this ballot.';
  return null;
}

/** "December 28" or "January 31, 2027" for a YYYY-MM-DD date. */
export function rcDateLabel(iso: string, withYear = false): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  });
}

/** The rules as readers see them on /vote, for one round. */
export function rcRules(round: RcRound): string[] {
  return [
    `This is the ${round.label}. Vote once per category each day, from ${rcDateLabel(round.opens)} through ${rcDateLabel(round.closes, true)}. Come back and vote again tomorrow.`,
    'Every place on the ballot is one we list on our Eat & Drink guide: local, open and checked at its address. Chains are not on the ballot.',
    'Votes cannot be bought. Sponsors and featured businesses get no extra votes, no better spot on the ballot and no help in the results.',
    `To keep it fair, each network can cast only ${RC_NETWORK_CAP} votes per category per day, and votes from bots or scripts are thrown out.`,
    `${round.month} winners are named ${round.winnersWhen}.`,
    `Readers\u2019 Choice runs every month. A fresh ballot opens ${round.nextMonth} 1, and each month\u2019s winners are named the first week of the next month. Votes never carry over from one month to the next.`,
    'The main categories stay the same from month to month, with one or two seasonal categories rotating in.',
    'In December, the monthly winners go head to head in a year-end final.',
  ];
}

/**
 * The phase the site acts on. Previews open voting early so the ballot can be
 * tested before launch; their votes go to separate test keys (see votestore.ts).
 * Vercel sets VERCEL_ENV; the Cloudflare build and functions set SITE_ENV.
 */
export function rcPhaseHere(today: string, vercelEnv = process.env.VERCEL_ENV || process.env.SITE_ENV): RcPhase {
  const phase = rcPhase(today);
  return phase === 'before' && vercelEnv !== 'production' ? 'open' : phase;
}

/** A round's id ("2027-02") back to the round, or undefined for anything that isn't one. */
export function rcRoundById(id: string): RcRound | undefined {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(id)) return undefined;
  const r = rcRound(`${id}-15`);
  return r.id === id ? r : undefined;
}

/** Rounds whose voting has ended by an El Paso date, newest first. A round still open never appears. */
export function rcClosedRounds(today: string): RcRound[] {
  const dayAfter = (iso: string) => new Date(Date.parse(`${iso}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
  const out: RcRound[] = [];
  for (let r = RC_FIRST_ROUND; r.closes < today; r = rcRound(dayAfter(r.closes))) out.unshift(r);
  return out;
}

type RcRow = { slug: string; name: string; votes: number; share: number };

export interface RcCategoryResult {
  slug: string;
  title: string;
  total: number;
  /** Enough votes to name a winner (RC_MIN_TO_SHOW), so a handful of votes never reads as a win. */
  named: boolean;
  /** More than one place finished level at the top. */
  tie: boolean;
  /** Every place with the top score, A to Z. One unless there is a tie. */
  winners: RcRow[];
  /** Up to three places after the winners. */
  runnersUp: RcRow[];
}

/** How many runners-up a category shows. */
export const RC_RUNNERS_UP = 3;

/** A closed round's results for every category, from the raw tallies. */
export function rcResults(tallies: Record<string, Record<string, number>>, cats: RcCategory[] = RC_LIVE): RcCategoryResult[] {
  return cats.map((cat) => {
    const s = standings(tallies[cat.slug] ?? {}, cat);
    const named = s.total >= RC_MIN_TO_SHOW;
    const top = s.rows[0]?.votes ?? 0;
    const winners = named ? s.rows.filter((r) => r.votes === top) : [];
    const runnersUp = named ? s.rows.slice(winners.length, winners.length + RC_RUNNERS_UP) : [];
    return { slug: cat.slug, title: cat.title, total: s.total, named, tie: winners.length > 1, winners, runnersUp };
  });
}
