import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';
import { GUIDES } from '../content/guides';
import { GUIDES_ES } from '../content/guides-es';
import { NEWS, formatDate } from '../content/news';
import { NEIGHBORHOODS } from '../content/neighborhoods';
import { STAYS } from '../content/stays';
import { ANNUAL_EVENTS, formatEventDate, type ConfirmedDate } from '../content/events';
import { NAV } from '../content/site';
import { VENUES } from '../content/venues';
import { TEAMS } from '../content/sports';
import { normalize } from './searchtext';

export type SearchItem = {
  /** What kind of page: shown as a label and used for the filter chips. */
  type: 'Eat & Drink' | 'Things to Do' | 'Guide' | 'News' | 'Neighborhood' | 'Stay' | 'Event' | 'Page';
  title: string;
  href: string;
  line: string;
  /** Normalized words to match against (see searchtext.ts), title first. */
  text: string;
  /** Names inside a story (its bold labels) or an event's confirmed dates, normalized. Ranks above plain text. */
  names?: string;
};

const words = (...parts: (string | string[] | undefined)[]) => normalize(parts.flat().filter(Boolean).join(' '));

/** Event names and section titles inside a story: its **bold** labels and ## headings. */
function storyNames(body: string[]): string[] {
  const out: string[] = [];
  for (const block of body) {
    for (const m of block.matchAll(/\*\*([^*]{2,120})\*\*/g)) out.push(m[1]);
    const h = block.match(/^#{2,3}\s+(.+)/);
    if (h) out.push(h[1]);
  }
  return out;
}

/** "january 23 jan 23 2027", so a search for the date finds the event. */
function dateWords(date?: ConfirmedDate): string[] {
  if (!date) return [];
  return [...new Set([date.start, date.end].filter(Boolean) as string[])].map((iso) => {
    const d = new Date(`${iso}T12:00:00Z`);
    const long = d.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
    const short = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
    const day = d.getUTCDate();
    return `${long} ${day} ${short} ${day} ${iso.slice(0, 4)}`;
  });
}

/** Every page a visitor might look for, built at render time from the same content the site shows. */
export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const n of NAV) items.push({ type: 'Page', title: n.label, href: n.href, line: n.blurb, text: words(n.label, n.blurb) });
  items.push(
    { type: 'Page', title: 'This weekend', href: '/this-weekend', line: 'What is on this weekend', text: words('this weekend events things to do tonight saturday sunday') },
    { type: 'Page', title: 'Border wait times', href: '/border-wait-times', line: 'Live waits at every El Paso crossing', text: words('border wait times bridge juarez bota ysleta pdn santa teresa tornillo cbp') },
    { type: 'Page', title: 'Submit an event or place', href: '/submit', line: 'Tell us what we are missing', text: words('submit event add listing suggest place correction') },
    { type: 'Page', title: 'Contact', href: '/contact', line: 'How to reach the editors', text: words('contact email editors correction tip reach us') },
    { type: 'Page', title: 'Get featured', href: '/featured', line: 'A labeled sponsor card for your business', text: words('featured sponsor advertise business listing') },
    { type: 'Page', title: 'The Weekend Drop', href: '/newsletter', line: 'Free weekend picks by email, coming soon', text: words('newsletter weekend drop email subscribe sign up weekly') },
    { type: 'Page', title: 'El Paso quiz', href: '/quiz', line: 'How El Paso are you?', text: words('quiz trivia game test how el paso are you') },
    { type: 'Page', title: "Readers' Choice", href: '/vote', line: 'Vote for the best of El Paso', text: words('readers choice vote ballot best of el paso awards winners') },
    { type: 'Page', title: 'Sunset times', href: '/sunset', line: "Tonight's sunset and where to watch it", text: words('sunset sunrise times tonight golden hour where to watch') },
    { type: 'Page', title: 'El Paso FAQ', href: '/faq', line: 'Quick answers about El Paso', text: words('faq questions answers time zone area code airport sales tax passport') },
    { type: 'Page', title: 'Free badge for listed places', href: '/badge', line: 'For restaurants and attractions we list', text: words('badge featured on elpaso.fyi free listed business sticker') },
    { type: 'Page', title: 'Find your neighborhood', href: '/neighborhoods/match', line: 'Three questions, one part of town', text: words('neighborhood quiz match where to stay which part of town area') },
  );
  for (const v of VENUES)
    items.push({ type: 'Page', title: v.name, href: `/venues/${v.slug}`, line: 'Bag rules, parking and tickets', text: words(v.name, v.short, v.kind, v.area, 'venue bag policy clear bag parking tickets box office', v.address) });
  for (const t of TEAMS)
    items.push({ type: 'Page', title: t.name, href: `/sports#${t.id}`, line: `${t.sport} · ${t.venueName}`, text: words(t.name, t.sport, t.level, 'schedule tickets home games season') });
  for (const p of PLACES)
    items.push({ type: 'Eat & Drink', title: p.name, href: `/eat/${p.slug}`, line: `${p.kind} · ${p.area} · ${p.price}`, text: words(p.name, p.kind, p.area, p.tags, p.blurb) });
  for (const t of THINGS)
    items.push({ type: 'Things to Do', title: t.name, href: `/do/${t.slug}`, line: `${t.kind} · ${t.area}`, text: words(t.name, t.kind, t.area, t.tags, t.blurb) });
  for (const g of GUIDES)
    items.push({ type: 'Guide', title: g.title, href: `/guides/${g.slug}`, line: g.dek, text: words(g.title, g.tags, g.dek) });
  for (const g of GUIDES_ES)
    items.push({ type: 'Guide', title: g.title, href: `/es/guides/${g.slug}`, line: `En español · ${g.dek}`, text: words(g.title, 'espanol spanish', g.dek) });
  for (const p of NEWS)
    items.push({ type: 'News', title: p.title, href: `/news/${p.slug}`, line: `${p.category} · ${formatDate(p.date)}`, text: words(p.title, p.tags, p.category, p.dek), names: words(storyNames(p.body), (p.events ?? []).flatMap((e) => [e.name, e.place ?? ''])) });
  for (const n of NEIGHBORHOODS)
    items.push({ type: 'Neighborhood', title: n.name, href: `/neighborhoods/${n.slug}`, line: n.oneLiner, text: words(n.name, n.side, n.knownFor, n.oneLiner) });
  for (const s of STAYS)
    items.push({ type: 'Stay', title: s.name, href: `/stay#${s.slug}`, line: `${s.kind} · ${s.area} · ${s.price}`, text: words(s.name, s.kind, s.area, s.bestFor, s.blurb) });
  for (const e of ANNUAL_EVENTS)
    items.push({
      type: 'Event',
      title: e.name,
      href: '/events',
      line: `${e.next ? `Next: ${formatEventDate(e.next)}` : e.window} · ${e.where}`,
      text: words(e.name, e.window, e.where, e.tags, e.what, e.next?.detail),
      names: words(dateWords(e.next)),
    });

  // One entry per page: a page listed twice (This Weekend is in the menu and
  // in the extra pages above) keeps the first entry and gains the other's words.
  const seen = new Map<string, SearchItem>();
  const out: SearchItem[] = [];
  for (const it of items) {
    const key = it.type === 'Event' ? `${it.href}#${it.title}` : it.href;
    const first = seen.get(key);
    if (first) first.text = `${first.text} ${it.text}`;
    else {
      seen.set(key, it);
      out.push(it);
    }
  }
  return out;
}
