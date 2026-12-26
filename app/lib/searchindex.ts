import { PLACES } from '../content/places';
import { THINGS } from '../content/things-to-do';
import { GUIDES } from '../content/guides';
import { GUIDES_ES } from '../content/guides-es';
import { NEWS, formatDate } from '../content/news';
import { NEIGHBORHOODS } from '../content/neighborhoods';
import { STAYS } from '../content/stays';
import { ANNUAL_EVENTS } from '../content/events';
import { NAV } from '../content/site';

export type SearchItem = {
  /** What kind of page: shown as a label and used for the filter chips. */
  type: 'Eat & Drink' | 'Things to Do' | 'Guide' | 'News' | 'Neighborhood' | 'Stay' | 'Event' | 'Page';
  title: string;
  href: string;
  line: string;
  /** Lowercased words to match against, title first. */
  text: string;
};

const words = (...parts: (string | string[] | undefined)[]) =>
  parts
    .flat()
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Every page a visitor might look for, built at render time from the same content the site shows. */
export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const n of NAV) items.push({ type: 'Page', title: n.label, href: n.href, line: n.blurb, text: words(n.label, n.blurb) });
  items.push(
    { type: 'Page', title: 'This weekend', href: '/this-weekend', line: 'What is on this weekend', text: words('this weekend events things to do tonight saturday sunday') },
    { type: 'Page', title: 'Border wait times', href: '/border-wait-times', line: 'Live waits at every El Paso crossing', text: words('border wait times bridge juarez bota ysleta pdn santa teresa tornillo cbp') },
    { type: 'Page', title: 'Submit an event or place', href: '/submit', line: 'Tell us what we are missing', text: words('submit event add listing suggest place correction') },
    { type: 'Page', title: 'Get featured', href: '/featured', line: 'A labeled sponsor card for your business', text: words('featured sponsor advertise business listing') },
  );
  for (const p of PLACES)
    items.push({ type: 'Eat & Drink', title: p.name, href: `/eat/${p.slug}`, line: `${p.kind} · ${p.area} · ${p.price}`, text: words(p.name, p.kind, p.area, p.tags, p.blurb) });
  for (const t of THINGS)
    items.push({ type: 'Things to Do', title: t.name, href: `/do/${t.slug}`, line: `${t.kind} · ${t.area}`, text: words(t.name, t.kind, t.area, t.tags, t.blurb) });
  for (const g of GUIDES)
    items.push({ type: 'Guide', title: g.title, href: `/guides/${g.slug}`, line: g.dek, text: words(g.title, g.tags, g.dek) });
  for (const g of GUIDES_ES)
    items.push({ type: 'Guide', title: g.title, href: `/es/guides/${g.slug}`, line: `En español · ${g.dek}`, text: words(g.title, 'espanol spanish', g.dek) });
  for (const p of NEWS)
    items.push({ type: 'News', title: p.title, href: `/news/${p.slug}`, line: `${p.category} · ${formatDate(p.date)}`, text: words(p.title, p.tags, p.category, p.dek) });
  for (const n of NEIGHBORHOODS)
    items.push({ type: 'Neighborhood', title: n.name, href: `/neighborhoods/${n.slug}`, line: n.oneLiner, text: words(n.name, n.side, n.knownFor, n.oneLiner) });
  for (const s of STAYS)
    items.push({ type: 'Stay', title: s.name, href: `/stay#${s.slug}`, line: `${s.kind} · ${s.area} · ${s.price}`, text: words(s.name, s.kind, s.area, s.bestFor, s.blurb) });
  for (const e of ANNUAL_EVENTS)
    items.push({ type: 'Event', title: e.name, href: '/events', line: `${e.window} · ${e.where}`, text: words(e.name, e.window, e.where, e.tags, e.what) });
  return items;
}
