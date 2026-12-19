import { GUIDES, type GuideStop } from '../content/guides';
import { THINGS } from '../content/things-to-do';
import { PLACES } from '../content/places';

/**
 * Builds a trip plan from the site's own itinerary guides and listings.
 * Nothing here is new information: every stop comes from a guide or a listing,
 * and every day links back to where it came from.
 */

export const LENGTHS = [
  { id: 'afternoon', label: 'An afternoon', days: 1 },
  { id: 'weekend', label: 'A weekend', days: 2 },
  { id: 'week', label: 'A week', days: 5 },
] as const;

export const WHO = [
  { id: 'solo', label: 'Just me' },
  { id: 'couple', label: 'Two of us' },
  { id: 'kids', label: 'Family with kids' },
  { id: 'friends', label: 'Friends' },
] as const;

export const LIKES = [
  { id: 'food', label: 'Food' },
  { id: 'outdoors', label: 'Hiking & views' },
  { id: 'history', label: 'History' },
  { id: 'museums', label: 'Museums' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'free', label: 'Free stuff' },
] as const;

export type LengthId = (typeof LENGTHS)[number]['id'];
export type WhoId = (typeof WHO)[number]['id'];
export type LikeId = (typeof LIKES)[number]['id'];

export interface PlanInput {
  length: LengthId;
  who: WhoId;
  likes: LikeId[];
}

export interface PlanDay {
  key: string;
  title: string;
  source: { label: string; href: string };
  stops: GuideStop[];
}

interface Block extends PlanDay {
  tags: LikeId[];
  base: number;
  kidsOnly?: boolean;
  grownUps?: boolean;
}

function guide(slug: string) {
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) throw new Error(`planner: missing guide ${slug}`);
  return g;
}

function fromGuide(slug: string) {
  const g = guide(slug);
  return { label: g.title, href: `/guides/${g.slug}` };
}

function blocks(): Block[] {
  const g48 = guide('first-48-hours-in-el-paso');
  const strip = (s: GuideStop, day: string) => ({ ...s, time: s.time.replace(`${day} `, '') });
  const out: Block[] = [
    {
      key: 'first48-sat',
      title: 'Mountain morning, downtown afternoon',
      source: fromGuide(g48.slug),
      stops: g48.stops.filter((s) => s.time.startsWith('Sat')).map((s) => strip(s, 'Sat')),
      tags: ['outdoors', 'food', 'museums'],
      base: 6,
    },
    {
      key: 'first48-sun',
      title: 'Pan dulce and the Mission Trail',
      source: fromGuide(g48.slug),
      stops: g48.stops.filter((s) => s.time.startsWith('Sun')).map((s) => strip(s, 'Sun')),
      tags: ['history', 'food'],
      base: 5,
    },
    {
      key: 'downtown',
      title: 'Downtown on foot',
      source: fromGuide('downtown-on-foot'),
      stops: guide('downtown-on-foot').stops,
      tags: ['museums', 'history', 'free'],
      base: 4,
    },
    {
      key: 'mountain',
      title: 'A mountain day',
      source: fromGuide('mountain-day'),
      stops: guide('mountain-day').stops,
      tags: ['outdoors', 'free'],
      base: 3,
    },
    {
      key: 'tacos',
      title: 'The taco crawl',
      source: fromGuide('tex-mex-crawl'),
      stops: guide('tex-mex-crawl').stops,
      tags: ['food'],
      base: 3,
    },
    {
      key: 'kids',
      title: 'A day for the kids',
      source: fromGuide('el-paso-with-kids'),
      stops: guide('el-paso-with-kids').stops.slice(0, 4),
      tags: [],
      base: 0,
      kidsOnly: true,
    },
    {
      key: 'free',
      title: 'A day that costs nothing',
      source: fromGuide('free-things-to-do-in-el-paso'),
      stops: guide('free-things-to-do-in-el-paso').stops.slice(0, 5),
      tags: ['free', 'museums'],
      base: 1,
    },
  ];

  THINGS.filter((t) => t.category === 'daytrip').forEach((t, i) => {
    out.push({
      key: `trip-${t.slug}`,
      title: `Day trip: ${t.name}`,
      source: { label: t.name, href: `/do/${t.slug}` },
      stops: [{ time: 'All day', title: t.name, detail: [t.blurb, ...(t.planning ?? []).slice(0, 1)].join(' '), href: `/do/${t.slug}` }],
      tags: t.tags.includes('wine') ? ['food'] : ['outdoors'],
      base: t.slug === 'white-sands-national-park' ? 2 : 1 - i * 0.1,
      grownUps: t.tags.includes('wine'),
    });
  });

  const bars = PLACES.filter((p) => (p.category === 'bar' || p.category === 'brewery') && (p.zone === 'Downtown' || p.zone === 'Central')).slice(0, 3);
  if (bars.length >= 2) {
    out.push({
      key: 'night',
      title: 'A night out',
      source: { label: 'Bars and breweries', href: '/eat' },
      stops: bars.map((p, i) => ({
        time: i === 0 ? 'First stop' : i === bars.length - 1 ? 'Last stop' : 'Next',
        title: p.name,
        detail: p.blurb,
        href: `/eat/${p.slug}`,
      })),
      tags: ['nightlife'],
      base: 1,
      grownUps: true,
    });
  }
  return out;
}

export function parsePlan(params: URLSearchParams): PlanInput {
  const length = (LENGTHS.find((l) => l.id === params.get('len'))?.id ?? 'weekend') as LengthId;
  const who = (WHO.find((w) => w.id === params.get('who'))?.id ?? 'couple') as WhoId;
  const likes = (params.get('likes') ?? '')
    .split(',')
    .filter((x): x is LikeId => LIKES.some((l) => l.id === x));
  return { length, who, likes };
}

export function planHref(input: PlanInput): string {
  const q = new URLSearchParams({ len: input.length, who: input.who });
  if (input.likes.length) q.set('likes', input.likes.join(','));
  return `/plan?${q.toString()}`;
}

export function buildPlan(input: PlanInput): PlanDay[] {
  const want = LENGTHS.find((l) => l.id === input.length)!.days;
  const kids = input.who === 'kids';

  const scored = blocks()
    .filter((b) => (kids ? !b.grownUps : !b.kidsOnly))
    .map((b) => ({
      b,
      score:
        b.base +
        b.tags.filter((t) => input.likes.includes(t)).length * 10 +
        (kids && b.kidsOnly ? 25 : 0) +
        (input.who === 'friends' && b.key === 'night' ? 3 : 0) +
        (input.length === 'afternoon' && b.key === (input.likes.includes('outdoors') ? 'mountain' : 'downtown') ? 30 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.b);

  const used = new Set<string>();
  const days: PlanDay[] = [];
  for (const b of scored) {
    if (days.length >= want) break;
    const stops = b.stops.filter((s) => !s.href || s.href === '/eat' || !used.has(s.href));
    if (stops.length < 1) continue;
    stops.forEach((s) => s.href && used.add(s.href));
    days.push({ key: b.key, title: b.title, source: b.source, stops });
  }

  // Keep the two halves of the first-48 weekend in order.
  const sat = days.findIndex((d) => d.key === 'first48-sat');
  const sun = days.findIndex((d) => d.key === 'first48-sun');
  if (sat > -1 && sun > -1 && sun < sat) [days[sat], days[sun]] = [days[sun], days[sat]];

  if (input.length === 'afternoon' && days[0]) {
    days[0] = { ...days[0], title: `${days[0].title}, the short version`, stops: days[0].stops.slice(0, 3) };
  }
  return days;
}
