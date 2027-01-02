// Writes app/content/page-dates.ts: a real last-updated day for every page in
// the sitemap that has no checked date of its own in its content.
//
//   node scripts/page-dates.mjs          rewrite the file from git history
//   node scripts/page-dates.mjs --check  fail if the file is out of date
//
// npm run build:static runs it first, so every deploy carries fresh dates.
// On a shallow clone (no history to read) it leaves the committed file alone.
//
// A page's day is the newest commit, in El Paso time, that changed one of the
// files that make that page: its own route folder, the components only it
// uses, and the content it shows. Shared plumbing (site settings, photos,
// page heroes, breadcrumbs, share buttons, the header and footer) doesn't
// count, so a site-wide tweak doesn't make every old page look new.
// Neighborhood and guide pages are dated by their own entry in the content
// file alone, so editing one neighborhood doesn't redate the other nine, and a
// change to the page layout they share (a new button, a spacing fix) doesn't
// make every one of them look new.
//
// Pages built from live data (Today, Sunset, Weather, Border wait times, the
// Readers' Choice ballots) are dated by the last change to the page itself,
// not by the data, which changes every hour.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const OUT = join(root, 'app', 'content', 'page-dates.ts');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });

const C = (name) => `app/components/${name}.tsx`;
const T = (name) => `app/content/${name}.ts`;
const L = (name) => `app/lib/${name}.ts`;
const RC = T('readers-choice');

/** Route → the files that make it. A folder means everything in it. */
const PAGES = {
  '/today': ['app/today', C('HappeningNext'), C('DayList')],
  '/sunset': ['app/sunset', L('sun')],
  '/weather': ['app/weather', L('weather'), T('climate')],
  '/border-wait-times': ['app/border-wait-times', L('border')],
  '/neighborhoods': ['app/neighborhoods/page.tsx', T('neighborhoods')],
  '/map': ['app/map', C('MapView'), L('mappins'), T('pins'), T('places'), T('things-to-do')],
  '/plan': ['app/plan', C('PlanForm'), C('BookStay'), C('BookingBox'), C('VisitorGuideCard'), L('planner'), L('catalog'), T('stays')],
  '/stay': ['app/stay', C('AreaTabs'), C('BookStay'), C('BookingBox'), C('Stay22Map'), C('StayFinder'), C('StayNav'), T('partner-stays'), T('pins'), T('stay-finder'), T('stay-guide'), T('stays')],
  '/vote': ['app/vote/page.tsx', C('VoteCategoryGrid'), RC],
  '/vote/results': ['app/vote/results', C('VoteResults'), RC],
  '/vote/[category]': ['app/vote/[category]', C('VoteBallot'), RC],
  '/submit': ['app/submit', C('SubmitForm')],
  '/about': ['app/about'],
  '/privacy': ['app/privacy', C('CookieChoices')],
  '/terms': ['app/terms'],
};

/** Pages dated by their own entry in a content file. */
const ENTRIES = [
  { prefix: '/neighborhoods', file: T('neighborhoods') },
  { prefix: '/guides', file: T('guides') },
  // A Spanish guide also shows facts from its English guide (sources, length).
  { prefix: '/es/guides', file: T('guides-es'), english: T('guides') },
];

const elPasoDay = (iso) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
const today = () => elPasoDay(new Date().toISOString());
const literal = (p) => `:(literal)${p}`;

/** Newest day any of these paths changed; today if one has uncommitted changes. */
function filesDay(paths) {
  const specs = paths.map(literal);
  if (git('status', '--porcelain', '--', ...specs).trim()) return today();
  const iso = git('log', '-1', '--format=%cI', '--', ...specs).trim();
  return iso ? elPasoDay(iso) : null;
}

/** The text of one top-level entry (by slug) in a content file. */
function entryText(source, slug) {
  if (source == null) return null;
  const lines = source.split('\n');
  const at = lines.findIndex((l) => l.startsWith(`    slug: '${slug}'`));
  if (at < 0) return null;
  let end = at + 1;
  while (end < lines.length && !/^    slug: '/.test(lines[end]) && !/^\];/.test(lines[end])) end++;
  // Start at the line that opens the entry; stop before the next entry opens.
  if (end < lines.length && /^    slug: '/.test(lines[end])) end--;
  return lines.slice(Math.max(0, at - 1), end).join('\n');
}

/** Newest day the entry for `slug` in `file` changed. */
function entryDay(file, slug) {
  const show = (rev) => {
    try {
      return git('show', `${rev}:${file}`);
    } catch {
      return null;
    }
  };
  const working = entryText(readFileSync(join(root, file), 'utf8'), slug);
  if (working !== entryText(show('HEAD'), slug)) return today();
  const commits = git('log', '--format=%H %cI', '--', literal(file)).trim().split('\n').filter(Boolean).map((l) => l.split(' '));
  for (const [sha, iso] of commits) {
    if (entryText(show(sha), slug) !== entryText(show(`${sha}^`), slug)) return elPasoDay(iso);
  }
  return null;
}

const newest = (...days) => days.filter(Boolean).sort().reverse()[0] ?? null;

/** Top-level slugs in a content file, in order. */
const slugsIn = (file) =>
  [...readFileSync(join(root, file), 'utf8').matchAll(/^    slug: '([^']+)'/gm)].map((m) => m[1]);

/** For a Spanish guide, the English guide it is built from. */
function englishSlug(file, slug) {
  const text = entryText(readFileSync(join(root, file), 'utf8'), slug) ?? '';
  return (text.match(/fromEnglish\('([^']+)'/) || [])[1] ?? null;
}

function compute() {
  const dates = {};
  for (const [route, paths] of Object.entries(PAGES)) {
    for (const p of paths) if (!existsSync(join(root, p))) throw new Error(`${route}: ${p} does not exist`);
    dates[route] = filesDay(paths);
  }
  for (const { prefix, file, english } of ENTRIES) {
    for (const slug of slugsIn(file)) {
      const en = english ? englishSlug(file, slug) : null;
      dates[`${prefix}/${slug}`] = newest(entryDay(file, slug), en ? entryDay(english, en) : null);
    }
  }
  return dates;
}

function render(dates) {
  const rows = Object.keys(dates)
    .sort()
    .map((k) => `  '${k}': '${dates[k]}',`)
    .join('\n');
  return `// Generated by scripts/page-dates.mjs from git history. Don't edit by hand:
// run \`node scripts/page-dates.mjs\` (npm run build:static does it for you).
//
// The day each page last changed, for pages with no checked date in their
// content. app/sitemap.ts reads it.
export const PAGE_DATES: Record<string, string> = {
${rows}
};
`;
}

const shallow = git('rev-parse', '--is-shallow-repository').trim() === 'true';
const check = process.argv.includes('--check');
if (shallow) {
  console.log('page-dates: shallow clone, so the committed app/content/page-dates.ts is used as is.');
  process.exit(0);
}
const dates = compute();
const text = render(dates);
if (check) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (current !== text) {
    console.error('app/content/page-dates.ts is out of date. Run: node scripts/page-dates.mjs');
    process.exit(1);
  }
  console.log('page-dates: up to date.');
} else {
  writeFileSync(OUT, text);
  console.log(`page-dates: wrote ${Object.keys(dates).length} dates to app/content/page-dates.ts`);
}
