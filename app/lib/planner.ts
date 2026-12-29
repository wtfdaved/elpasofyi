import { THINGS, type Thing } from '../content/things-to-do';
import { PLACES, type Place } from '../content/places';
import { PINS } from '../content/pins';
import { EATERIES, VISITS, type Meal, type Visit } from '../content/visits';
import { milesBetween } from './geo';
import { elPasoClock, sunsetOn } from './sun';
import { mapsUrl, thingMapsUrl } from './links';

/**
 * Builds a day-by-day El Paso plan from our own listings.
 *
 * Each day is one part of town, so the driving stays short. Every stop is
 * checked against the days it is open (content/visits.ts) for the actual date,
 * meals are picked from places serving that meal that day and close to the
 * stop before, and the sunset stop gets that evening's sunset time.
 * Nothing here is new information: every stop links to its listing.
 */

export const LENGTHS = [
  { id: 'afternoon', label: 'An afternoon', days: 1 },
  { id: 'day', label: 'One day', days: 1 },
  { id: 'weekend', label: 'A weekend', days: 2 },
  { id: 'long', label: 'Three days', days: 3 },
  { id: 'week', label: 'Five days', days: 5 },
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
  /** First day of the trip, YYYY-MM-DD. */
  start: string;
}

export interface PlanStop {
  time: string;
  title: string;
  detail: string;
  href?: string;
  /** Which days it is open, when that matters. */
  open?: string;
  /** A planning caveat from our notes. */
  note?: string;
  /** How far it is from the stop before. */
  hop?: string;
  mapsHref: string;
}

export interface PlanDay {
  key: string;
  title: string;
  date: string;
  dateLabel: string;
  area: string;
  stops: PlanStop[];
  /** Our longer guide for this kind of day, when there is one. */
  more?: { label: string; href: string };
}

export interface Plan {
  days: PlanDay[];
  notes: string[];
}

type Step =
  | { kind: 'visit'; time: string; pick: string[]; count?: number }
  | { kind: 'meal'; time: string; meal: Meal; pick: string[] }
  | { kind: 'sunset'; pick: string[] };

interface Template {
  key: string;
  title: string;
  area: string;
  tags: LikeId[];
  base: number;
  kidsOnly?: boolean;
  dayTrip?: boolean;
  more?: { label: string; href: string };
  steps: Step[];
}

const DOWNTOWN_EATS = ['kress-market', 'cafe-central', 'anson-11', 'the-tap', 'taconeta'];
const DOWNTOWN_DINNER = ['anson-11', 'cafe-central', 'oak-and-antler', 'the-tap', 'taconeta'];
const DOWNTOWN_BARS = ['the-tiki-room', 'the-berkeley', 'the-tap'];
const WEST_EATS = ['lucys-cafe', 'state-line', 'ripe-eatery'];
const CENTRAL_EATS = ['l-and-j-cafe', 'kikis-restaurant-bar', 'cafe-mayapan', 'taconeta'];

const TEMPLATES: Template[] = [
  {
    key: 'downtown',
    title: 'Downtown on foot',
    area: 'Downtown',
    tags: ['museums', 'history', 'free', 'food', 'nightlife'],
    base: 6,
    more: { label: 'Downtown on foot', href: '/guides/downtown-on-foot' },
    steps: [
      { kind: 'visit', time: 'Morning', pick: ['el-paso-museum-of-history', 'el-paso-museum-of-art', 'mexican-american-cultural-center'] },
      { kind: 'meal', time: 'Lunch', meal: 'lunch', pick: DOWNTOWN_EATS },
      { kind: 'visit', time: 'Afternoon', pick: ['el-paso-museum-of-art', 'mexican-american-cultural-center', 'el-paso-holocaust-museum', 'downtown-art-district'] },
      { kind: 'visit', time: 'Late afternoon', pick: ['downtown-art-district', 'san-jacinto-plaza'] },
      { kind: 'sunset', pick: ['scenic-drive-overlook'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: DOWNTOWN_DINNER },
      { kind: 'meal', time: 'Later', meal: 'drinks', pick: DOWNTOWN_BARS },
    ],
  },
  {
    key: 'mountains',
    title: 'Mountain morning, West Side afternoon',
    area: 'Franklin Mountains and the West Side',
    tags: ['outdoors', 'museums', 'food', 'free'],
    base: 5,
    more: { label: 'A mountain day', href: '/guides/mountain-day' },
    steps: [
      { kind: 'meal', time: 'Breakfast', meal: 'breakfast', pick: ['lucys-cafe'] },
      { kind: 'visit', time: 'Morning', pick: ['franklin-mountains-state-park', 'mckelligon-canyon'] },
      { kind: 'meal', time: 'Lunch', meal: 'lunch', pick: WEST_EATS },
      { kind: 'visit', time: 'Afternoon', pick: ['centennial-museum', 'zin-valle-vineyards', 'utep-miners'] },
      { kind: 'sunset', pick: ['scenic-drive-overlook', 'transmountain-road'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: ['state-line', 'ripe-eatery', 'lucys-cafe', ...DOWNTOWN_DINNER] },
      { kind: 'meal', time: 'Later', meal: 'drinks', pick: ['the-hoppy-monk', ...DOWNTOWN_BARS] },
    ],
  },
  {
    key: 'missions',
    title: 'The Mission Trail and old El Paso',
    area: 'Lower Valley and Central',
    tags: ['history', 'food', 'free'],
    base: 4,
    more: { label: 'The first 48 hours', href: '/guides/first-48-hours-in-el-paso' },
    steps: [
      { kind: 'meal', time: 'Breakfast', meal: 'breakfast', pick: ['salt-and-honey', 'savage-goods', 'cafe-mayapan'] },
      { kind: 'visit', time: 'Morning', pick: ['el-paso-mission-trail'] },
      { kind: 'meal', time: 'Lunch', meal: 'lunch', pick: CENTRAL_EATS },
      { kind: 'visit', time: 'Afternoon', pick: ['chamizal-national-memorial', 'concordia-cemetery'] },
      { kind: 'visit', time: 'Late afternoon', pick: ['lincoln-park', 'concordia-cemetery'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: ['l-and-j-cafe', 'kikis-restaurant-bar', 'taconeta', ...DOWNTOWN_DINNER] },
      { kind: 'meal', time: 'Later', meal: 'drinks', pick: DOWNTOWN_BARS },
    ],
  },
  {
    key: 'northeast',
    title: 'Two museums and the road over the mountain',
    area: 'Northeast, then over to the West Side',
    tags: ['history', 'museums', 'outdoors', 'free'],
    base: 2,
    steps: [
      { kind: 'visit', time: 'Morning', pick: ['el-paso-museum-of-archaeology', 'national-border-patrol-museum'], count: 2 },
      { kind: 'visit', time: 'Midday', pick: ['transmountain-road'] },
      { kind: 'meal', time: 'Lunch', meal: 'lunch', pick: WEST_EATS },
      { kind: 'visit', time: 'Afternoon', pick: ['centennial-museum', 'utep-miners'] },
      { kind: 'sunset', pick: ['scenic-drive-overlook', 'mckelligon-canyon'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: [...DOWNTOWN_DINNER, 'state-line'] },
    ],
  },
  {
    key: 'kids',
    title: 'A day for the kids',
    area: 'Central and Downtown',
    tags: [],
    base: 0,
    kidsOnly: true,
    more: { label: 'El Paso with kids', href: '/guides/el-paso-with-kids' },
    steps: [
      { kind: 'visit', time: 'Morning', pick: ['el-paso-zoo', 'la-nube'] },
      { kind: 'meal', time: 'Lunch', meal: 'lunch', pick: ['kress-market', 'l-and-j-cafe', 'salt-and-honey', 'taconeta', ...DOWNTOWN_EATS] },
      { kind: 'visit', time: 'Afternoon', pick: ['la-nube', 'el-paso-museum-of-history', 'chamizal-national-memorial'] },
      { kind: 'visit', time: 'Late afternoon', pick: ['san-jacinto-plaza'] },
      { kind: 'sunset', pick: ['scenic-drive-overlook'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: ['l-and-j-cafe', 'state-line', 'kikis-restaurant-bar', 'anson-11'] },
    ],
  },
  {
    key: 'white-sands',
    title: 'Day trip: White Sands',
    area: 'Alamogordo, New Mexico',
    tags: ['outdoors'],
    base: 3,
    dayTrip: true,
    more: { label: 'White Sands National Park', href: '/do/white-sands-national-park' },
    steps: [
      { kind: 'meal', time: 'Breakfast', meal: 'breakfast', pick: ['lucys-cafe'] },
      { kind: 'visit', time: 'All day', pick: ['white-sands-national-park'] },
      { kind: 'sunset', pick: ['white-sands-national-park'] },
    ],
  },
  {
    key: 'mesilla',
    title: 'Day trip: Old Mesilla and the Upper Valley',
    area: 'Up the valley into New Mexico',
    tags: ['history', 'food'],
    base: 1.5,
    dayTrip: true,
    more: { label: 'Old Mesilla & Las Cruces', href: '/do/mesilla-las-cruces' },
    steps: [
      { kind: 'visit', time: 'Midday', pick: ['zin-valle-vineyards'] },
      { kind: 'visit', time: 'Afternoon', pick: ['mesilla-las-cruces'] },
      { kind: 'meal', time: 'Dinner', meal: 'dinner', pick: ['ardovinos-desert-crossing', 'state-line', 'lucys-cafe'] },
    ],
  },
  {
    key: 'guadalupe',
    title: 'Day trip: Guadalupe Mountains',
    area: 'About two hours east',
    tags: ['outdoors'],
    base: 0.5,
    dayTrip: true,
    more: { label: 'Guadalupe Mountains National Park', href: '/do/guadalupe-mountains' },
    steps: [
      { kind: 'meal', time: 'Breakfast', meal: 'breakfast', pick: ['salt-and-honey', 'lucys-cafe'] },
      { kind: 'visit', time: 'All day', pick: ['guadalupe-mountains'] },
    ],
  },
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Open Tue–Sat", "Open Wed–Sun", or a list; nothing when it is every day. */
export function openLabel(days: number[]): string | undefined {
  if (days.length === 7 || days.length === 0) return undefined;
  const set = new Set(days);
  const startAt = [0, 1, 2, 3, 4, 5, 6].find((d) => set.has(d) && !set.has((d + 6) % 7));
  if (startAt !== undefined) {
    let len = 0;
    while (len < 7 && set.has((startAt + len) % 7)) len++;
    if (len === days.length) return len === 1 ? `${DAY_NAMES[startAt]} only` : `Open ${DAY_NAMES[startAt]}–${DAY_NAMES[(startAt + len - 1) % 7]}`;
  }
  return `Open ${[...days].sort((a, b) => a - b).map((d) => DAY_NAMES[d]).join(', ')}`;
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

function weekday(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** "12-25" from "2026-12-25": the key holiday closures use. */
function monthDay(iso: string): string {
  return iso.slice(5, 10);
}

/** Open on this weekday, and not on one of its yearly or one-time closed dates. */
export function visitOpen(v: Visit | undefined, wd: number, date: string): boolean {
  return !!v && v.open.includes(wd) && !v.closed?.includes(monthDay(date)) && !v.closedOn?.includes(date);
}

function dateLabel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** The next Saturday on or after today, El Paso time. */
export function nextSaturday(from = new Date()): string {
  const today = from.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
  return addDays(today, (6 - weekday(today) + 7) % 7);
}

function isIsoDate(s: string | null): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`));
}

export function parsePlan(params: URLSearchParams, fallbackStart = nextSaturday()): PlanInput {
  const length = (LENGTHS.find((l) => l.id === params.get('len'))?.id ?? 'weekend') as LengthId;
  const who = (WHO.find((w) => w.id === params.get('who'))?.id ?? 'couple') as WhoId;
  const likes = (params.get('likes') ?? '')
    .split(',')
    .filter((x): x is LikeId => LIKES.some((l) => l.id === x));
  const d = params.get('start');
  return { length, who, likes, start: isIsoDate(d) ? d : fallbackStart };
}

export function planHref(input: PlanInput): string {
  const q = new URLSearchParams({ len: input.length, who: input.who, start: input.start });
  if (input.likes.length) q.set('likes', input.likes.join(','));
  return `/plan?${q.toString()}`;
}

function hopLabel(fromKey: string | undefined, toKey: string): string | undefined {
  if (!fromKey) return undefined;
  const a = PINS[fromKey];
  const b = PINS[toKey];
  if (!a || !b) return undefined;
  const mi = milesBetween(a, b);
  if (mi < 0.5) return 'A short walk from the last stop';
  if (mi < 1.5) return 'About a mile from the last stop';
  return `About ${Math.round(mi)} miles from the last stop`;
}

interface Ctx {
  wd: number;
  /** The date being planned, "2026-12-30". */
  date: string;
  /** Month-day of the date being planned, for yearly closures and date notes. */
  md: string;
  kids: boolean;
  usedThings: Set<string>;
  usedPlaces: Set<string>;
  lastKey?: string;
}

function thingOk(slug: string, ctx: Ctx): Thing | undefined {
  const t = THINGS.find((x) => x.slug === slug);
  const v = VISITS[slug];
  if (!t || !v || ctx.usedThings.has(slug)) return undefined;
  if (!visitOpen(v, ctx.wd, ctx.date) || v.plannerAvoidOn?.includes(ctx.date)) return undefined;
  if (ctx.kids && (v.adults || !v.kids)) return undefined;
  return t;
}

function placeOk(slug: string, meal: Meal, ctx: Ctx): Place | undefined {
  const p = PLACES.find((x) => x.slug === slug);
  const e = EATERIES[slug];
  if (!p || !e || ctx.usedPlaces.has(slug)) return undefined;
  if (!e.serves[meal]?.includes(ctx.wd)) return undefined;
  if (ctx.kids && e.adults) return undefined;
  return p;
}

function thingStop(t: Thing, time: string, ctx: Ctx): PlanStop {
  const v = VISITS[t.slug];
  const key = `do/${t.slug}`;
  const stop: PlanStop = {
    time,
    title: t.name,
    detail: t.blurb,
    href: `/do/${t.slug}`,
    open: openLabel(v.open),
    note: v.dateNotesOn?.[ctx.date] ?? v.dateNotes?.[ctx.md] ?? v.note,
    hop: hopLabel(ctx.lastKey, key),
    mapsHref: thingMapsUrl(t),
  };
  if (PINS[key]) ctx.lastKey = key;
  ctx.usedThings.add(t.slug);
  return stop;
}

function placeStop(p: Place, time: string, meal: Meal, ctx: Ctx): PlanStop {
  const key = `eat/${p.slug}`;
  const stop: PlanStop = {
    time,
    title: p.name,
    detail: p.blurb,
    href: `/eat/${p.slug}`,
    open: openLabel(EATERIES[p.slug].serves[meal] ?? []),
    hop: hopLabel(ctx.lastKey, key),
    mapsHref: mapsUrl(p.name, p.address),
  };
  if (PINS[key]) ctx.lastKey = key;
  ctx.usedPlaces.add(p.slug);
  return stop;
}

/** Of the candidates open for this meal, the best mix of list order and closeness to the last stop. */
function nearestPlace(pick: string[], meal: Meal, ctx: Ctx): Place | undefined {
  const ok = pick.map((s) => placeOk(s, meal, ctx)).filter((p): p is Place => !!p);
  if (!ok.length) return undefined;
  const from = ctx.lastKey ? PINS[ctx.lastKey] : undefined;
  if (!from) return ok[0];
  const cost = (p: Place) => {
    const pin = PINS[`eat/${p.slug}`];
    return (pin ? milesBetween(from, pin) : 5) + ok.indexOf(p) * 0.75;
  };
  return [...ok].sort((a, b) => cost(a) - cost(b))[0];
}

type Part = 'afternoon' | 'full';

function runTemplate(tpl: Template, date: string, input: PlanInput, used: { things: Set<string>; places: Set<string> }, part: Part) {
  const wd = weekday(date);
  const kids = input.who === 'kids';
  const wantsNight = !kids && (input.likes.includes('nightlife') || input.who === 'friends');
  const md = monthDay(date);
  const ctx: Ctx = { wd, date, md, kids, usedThings: new Set(used.things), usedPlaces: new Set(used.places) };
  const stops: PlanStop[] = [];
  let filled = 0;
  let wanted = 0;

  const steps = tpl.steps.filter((s) => {
    if (s.kind === 'meal' && s.meal === 'drinks') return wantsNight;
    if (s.kind === 'meal' && s.meal === 'breakfast') return part === 'full';
    if (part === 'afternoon') {
      if (s.kind === 'visit' && (s.time === 'Morning' || s.time === 'Midday')) return false;
      if (s.kind === 'meal' && s.meal === 'lunch') return false;
    }
    return true;
  });

  for (const s of steps) {
    if (s.kind === 'sunset') {
      wanted++;
      const slug = s.pick.find((x) => visitOpen(VISITS[x], wd, date) && !VISITS[x].plannerAvoidOn?.includes(date) && (x === 'white-sands-national-park' || !ctx.usedThings.has(x)));
      if (!slug) continue;
      const t = THINGS.find((x) => x.slug === slug)!;
      const at = elPasoClock(sunsetOn(date));
      if (slug === 'white-sands-national-park') {
        if (!ctx.usedThings.has(slug)) continue;
        stops.push({
          time: `Sunset, about ${at}`,
          title: 'Stay for sunset on the dunes',
          detail: 'The light on the gypsum is the reason to stay late. Check the park’s closing time for the day before you plan the drive back.',
          href: `/do/${t.slug}`,
          mapsHref: thingMapsUrl(t),
        });
      } else {
        stops.push(thingStop(t, `Sunset, about ${at}`, ctx));
      }
      filled++;
    } else if (s.kind === 'visit') {
      for (let i = 0; i < (s.count ?? 1); i++) {
        wanted++;
        const t = s.pick.map((x) => thingOk(x, ctx)).find(Boolean);
        if (t) {
          stops.push(thingStop(t, i === 0 ? s.time : `Late ${s.time.toLowerCase()}`, ctx));
          filled++;
        }
      }
    } else {
      wanted++;
      const p = nearestPlace(s.pick, s.meal, ctx);
      if (p) {
        stops.push(placeStop(p, s.time, s.meal, ctx));
        filled++;
      }
    }
  }
  const mainVisit = stops.some((x) => x.href?.startsWith('/do/'));
  return { stops: mainVisit ? stops : [], fill: wanted ? filled / wanted : 0, ctx };
}

function scoreTemplate(tpl: Template, input: PlanInput, days: number): number {
  const kids = input.who === 'kids';
  let s = tpl.base + tpl.tags.filter((t) => input.likes.includes(t)).length * 10;
  if (kids && tpl.kidsOnly) s += 25;
  if (tpl.dayTrip && days < 2 && !input.likes.includes('outdoors')) s -= 50;
  if (tpl.dayTrip && days >= 3) s += 4;
  if (tpl.key === 'guadalupe' && kids) s -= 50;
  if (tpl.key === 'mesilla' && kids) s -= 3;
  return s;
}

export function buildPlan(input: PlanInput): Plan {
  const len = LENGTHS.find((l) => l.id === input.length)!;
  const kids = input.who === 'kids';
  const pool = TEMPLATES.filter((t) => (kids ? true : !t.kidsOnly));
  const used = { things: new Set<string>(), places: new Set<string>() };
  const days: PlanDay[] = [];
  const left = new Set(pool.map((t) => t.key));
  const part: Part = input.length === 'afternoon' ? 'afternoon' : 'full';

  for (let i = 0; i < len.days; i++) {
    const date = addDays(input.start, i);
    let best: { tpl: Template; run: ReturnType<typeof runTemplate>; score: number } | undefined;
    for (const tpl of pool) {
      if (!left.has(tpl.key)) continue;
      if (part === 'afternoon' && tpl.dayTrip) continue;
      const run = runTemplate(tpl, date, input, used, part);
      if (!run.stops.length) continue;
      // A day that loses its stops to closures on this date drops down the list.
      const score = scoreTemplate(tpl, input, len.days) * (0.4 + 0.6 * run.fill) + run.fill * 3;
      if (!best || score > best.score) best = { tpl, run, score };
    }
    if (!best) break;
    left.delete(best.tpl.key);
    best.run.ctx.usedThings.forEach((x) => used.things.add(x));
    best.run.ctx.usedPlaces.forEach((x) => used.places.add(x));
    days.push({
      key: `${best.tpl.key}-${date}`,
      title: part === 'afternoon' ? `${best.tpl.title}: the afternoon version` : best.tpl.title,
      date,
      dateLabel: dateLabel(date),
      area: best.tpl.area,
      stops: best.run.stops,
      more: best.tpl.more,
    });
  }

  const notes: string[] = [];
  const month = Number(input.start.slice(5, 7));
  if (month >= 5 && month <= 9) {
    notes.push('It is hot season, so hikes come first thing in the morning and the afternoons lean indoors. Carry more water than feels necessary.');
  }
  if (month === 11 || month === 12 || month === 1) {
    notes.push(`The sun sets early this time of year (about ${elPasoClock(sunsetOn(input.start))} on your first day), so the hikes are in the morning.`);
  }
  notes.push('Every stop is matched to the days it opens, from each place’s own website or its Visit El Paso listing as of December 2026. Hours still change, so check before you go.');
  return { days, notes };
}
