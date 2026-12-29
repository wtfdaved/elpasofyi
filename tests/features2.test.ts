// Venue guides, sports, the quiz, guide and list sponsor spots, and shared trips. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { VENUES } = await import('../app/content/venues.ts');
const { TEAMS, HOME_DATES, DATE_TEAM, upcomingHomeDates } = await import('../app/content/sports.ts');
const { QUIZ, ROUND } = await import('../app/content/quiz.ts');
const { PARTNER_STAYS } = await import('../app/content/partner-stays.ts');
const { THINGS } = await import('../app/content/things-to-do.ts');
const { GUIDES } = await import('../app/content/guides.ts');
const { PINS } = await import('../app/content/pins.ts');
const { pickSponsor, sponsorProblems } = await import('../app/content/sponsors.ts');
const { parseShared, shareUrl, SHARE_MAX } = await import('../app/lib/trip.ts');

const real = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
};

test('venue guides link only to stays, listings and pins that exist', () => {
  const stays = new Set(PARTNER_STAYS.map((s) => s.id));
  const things = new Set(THINGS.map((t) => `/do/${t.slug}`));
  const teams = new Set(TEAMS.map((t) => t.id));
  assert.equal(new Set(VENUES.map((v) => v.slug)).size, VENUES.length);
  for (const v of VENUES) {
    for (const id of v.stayIds) assert.ok(stays.has(id), `${v.slug}: no stay ${id}`);
    if (v.doHref) assert.ok(things.has(v.doHref), `${v.slug}: no listing ${v.doHref}`);
    if (v.eatNear) assert.ok(PINS[v.eatNear], `${v.slug}: no pin ${v.eatNear}`);
    for (const t of v.teams ?? []) assert.ok(teams.has(t), `${v.slug}: no team ${t}`);
    assert.ok(v.sources.length > 0 && v.sources.every((s) => s.url.startsWith('https://')), `${v.slug}: sources`);
    assert.ok(!/\$\d/.test(JSON.stringify(v)), `${v.slug} prints a price`);
  }
});

test('sports: every team venue has a guide and every home date is real and labeled', () => {
  const venues = new Set(VENUES.map((v) => v.slug));
  const teams = new Set(TEAMS.map((t) => t.id));
  for (const t of TEAMS) if (t.venue) assert.ok(venues.has(t.venue), `${t.id}: no venue ${t.venue}`);
  for (const d of HOME_DATES) {
    assert.ok(real(d.date), `${d.team} ${d.date}`);
    if (d.end) assert.ok(real(d.end) && d.end >= d.date, `${d.team} ${d.end}`);
    assert.ok(DATE_TEAM[d.team], `no label for ${d.team}`);
    assert.ok(teams.has(DATE_TEAM[d.team].team), `label for ${d.team} points at no team`);
  }
});

test('home dates drop once their last day has passed', () => {
  const list = upcomingHomeDates('2027-01-16');
  assert.ok(list.some((d) => d.team === 'rhinos' && d.date === '2027-01-15'), 'a weekend pair stays through its second day');
  assert.ok(!list.some((d) => d.date < '2027-01-15'));
  assert.ok(upcomingHomeDates('2027-01-17').every((d) => (d.end ?? d.date) >= '2027-01-17'));
});

test('quiz: unique questions, a real right answer, and links to pages that exist', () => {
  assert.ok(QUIZ.length >= ROUND);
  assert.equal(new Set(QUIZ.map((q) => q.id)).size, QUIZ.length);
  const guides = new Set(GUIDES.map((g) => `/guides/${g.slug}`));
  const things = new Set(THINGS.map((t) => `/do/${t.slug}`));
  const venues = new Set(VENUES.map((v) => `/venues/${v.slug}`));
  const pages = new Set(['/faq', '/sports']);
  for (const q of QUIZ) {
    assert.ok(q.answer >= 0 && q.answer < q.choices.length, q.id);
    assert.equal(new Set(q.choices).size, q.choices.length, `${q.id} repeats a choice`);
    assert.ok(guides.has(q.href) || things.has(q.href) || venues.has(q.href) || pages.has(q.href), `${q.id}: ${q.href}`);
  }
});

test('the new guides have sources and a checked date', () => {
  for (const slug of ['el-paso-airport-guide', 'dog-friendly-el-paso', 'hidden-gems-el-paso']) {
    const g = GUIDES.find((x) => x.slug === slug);
    assert.ok(g, slug);
    assert.ok(g!.checked && g!.sources && g!.sources.length >= 5, `${slug} needs sources`);
  }
  const gems = GUIDES.find((x) => x.slug === 'hidden-gems-el-paso')!;
  const things = new Set(THINGS.map((t) => `/do/${t.slug}`));
  for (const s of gems.stops) if (s.href?.startsWith('/do/')) assert.ok(things.has(s.href), s.href);
});

test('guide sponsor spots show only on guides, and the Best of lists take none', () => {
  const good = { name: 'Example Co.', blurb: 'A line.', href: 'https://example.com', page: 'guides' as const, start: '2027-01-01', end: '2027-01-31' };
  assert.equal(pickSponsor([good], 'guides', '2027-01-10'), good);
  assert.equal(pickSponsor([good], 'eat', '2027-01-10'), undefined);
  const best = { ...good, page: 'best' as never };
  assert.ok(sponsorProblems(best).length > 0, 'a best-list sponsor entry must fail the checks');
  assert.equal(pickSponsor([best], 'best' as never, '2027-01-10'), undefined);
});

test('Best of list pages carry no sponsor slot', async () => {
  const { readFile } = await import('node:fs/promises');
  const page = await readFile(new URL('../app/best/[slug]/page.tsx', import.meta.url), 'utf8');
  assert.ok(!page.includes('SponsorSlot'));
});

test('a shared trip link keeps only real listing ids, once each', () => {
  const known = (id: string) => ['do/la-nube', 'eat/l-and-j-cafe'].includes(id);
  const url = shareUrl('https://elpaso.fyi', ['do/la-nube', 'eat/l-and-j-cafe']);
  assert.equal(url, 'https://elpaso.fyi/trip#list=do%2Fla-nube,eat%2Fl-and-j-cafe');
  assert.deepEqual(parseShared(new URL(url).search, known, new URL(url).hash), ['do/la-nube', 'eat/l-and-j-cafe']);
  assert.ok(url.includes('/trip#list='), 'the list rides after the #');
  assert.deepEqual(parseShared('?list=do/la-nube,do/la-nube,eat/nope,<script>,stay/x', known), ['do/la-nube']);
  assert.deepEqual(parseShared('', known), []);
  const many = Array.from({ length: SHARE_MAX + 5 }, (_, i) => `do/x-${i}`);
  assert.equal(parseShared(`?list=${many.join(',')}`, () => true).length, SHARE_MAX);
});

test('the Sun Bowl alert shows on the stadium page and the Sports card, and links to the game-day guide', async () => {
  const { SUN_BOWL_2026_ALERT } = await import('../app/content/venues.ts');
  const { NEWS } = await import('../app/content/news.ts');
  assert.equal(VENUES.find((v: { slug: string }) => v.slug === 'sun-bowl-stadium')?.alert, SUN_BOWL_2026_ALERT);
  assert.equal(TEAMS.find((t: { id: string }) => t.id === 'sun-bowl')?.alert, SUN_BOWL_2026_ALERT);
  const slug = SUN_BOWL_2026_ALERT.href.replace('/news/', '');
  assert.ok(NEWS.some((p: { slug: string }) => p.slug === slug), 'game-day guide exists');
  assert.match(SUN_BOWL_2026_ALERT.usualLabel, /regular-season/);
});

test('the Sun Bowl alert stops showing after December 31, El Paso time', async () => {
  const { SUN_BOWL_2026_ALERT, alertShowing } = await import('../app/content/venues.ts');
  assert.equal(SUN_BOWL_2026_ALERT.until, '2026-12-31');
  assert.equal(alertShowing(SUN_BOWL_2026_ALERT, '2026-12-31'), true);
  assert.equal(alertShowing(SUN_BOWL_2026_ALERT, '2027-01-01'), false);
  assert.equal(alertShowing(undefined, '2026-12-28'), false);
});

test('day trips outside El Paso get map links in their own town', async () => {
  const { THINGS } = await import('../app/content/things-to-do.ts');
  const { thingMapsUrl } = await import('../app/lib/links.ts');
  const trips = THINGS.filter((t: { category: string }) => t.category === 'daytrip');
  assert.ok(trips.length >= 4);
  for (const t of trips) {
    const q = decodeURIComponent(thingMapsUrl(t).split('query=')[1]);
    assert.doesNotMatch(q, /El Paso, TX/, `${t.slug} map link points at El Paso`);
  }
  assert.match(decodeURIComponent(thingMapsUrl({ name: 'Scenic Drive Overlook' })), /El Paso, TX/);
});
