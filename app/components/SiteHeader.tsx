'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BedDouble,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  CloudSun,
  MapPinned,
  Medal,
  Menu,
  MountainSnow,
  Newspaper,
  Route,
  Search,
  Sparkles,
  Sun,
  Ticket,
  Trophy,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import { HEADER_NAV, NAV } from '../content/site';
import TripLink from './TripLink';
import WeatherChip from './WeatherChip';
import { LogoMark, Wordmark } from './Logo';

export const ICONS: Record<string, LucideIcon> = {
  '/plan': Route,
  '/eat': Utensils,
  '/do': MountainSnow,
  '/stay': BedDouble,
  '/this-weekend': Sparkles,
  '/best': Trophy,
  '/today': Sun,
  '/events': CalendarDays,
  '/news': Newspaper,
  '/guides': BookOpen,
  '/neighborhoods': Building2,
  '/map': MapPinned,
  '/weather': CloudSun,
  '/sports': Medal,
  '/venues': Ticket,
};

/** Every menu row needs an icon; a NAV entry added without one falls back to this instead of crashing the menu. */
const iconFor = (href: string): LucideIcon => ICONS[href] ?? ChevronRight;

/** The four sections most visitors come for get big tiles; Plan a Trip gets the wide card above them. */
const LEAD = '/plan';
const TILES = ['/eat', '/do', '/stay', '/this-weekend'];

/** One-line blurbs that fit a half-width tile on a phone; the full blurbs stay in NAV for the footer. */
const TILE_BLURB: Record<string, string> = {
  '/eat': 'Tacos, bars, coffee',
  '/do': 'Hikes, museums, games',
  '/stay': 'Hotels by area',
  '/this-weekend': 'Friday to Sunday',
};

const byHref = (href: string) => NAV.find((item) => item.href === href)!;

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) toggle.current?.focus();
  }, []);

  // Any navigation closes the menu.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // While the menu is open: the page behind it stays put, Escape closes it,
  // focus starts on the first link and Tab stays inside the menu and its button.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const first = panel.current?.querySelector<HTMLElement>('a[href]');
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !panel.current || !toggle.current) return;
      const links = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href], button'));
      const stops = [toggle.current, ...links];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      if (at === -1) return;
      const next = e.shiftKey ? at - 1 : at + 1;
      if (next < 0 || next >= stops.length) {
        e.preventDefault();
        stops[next < 0 ? stops.length - 1 : 0].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const current = (href: string) => (isActive(href) ? ('page' as const) : undefined);

  const lead = byHref(LEAD);
  const LeadIcon = iconFor(LEAD);
  const rest = NAV.filter((item) => item.href !== LEAD && !TILES.includes(item.href));

  return (
    <header className="sticky top-0 z-50 border-b border-sand-line bg-sand/95 backdrop-blur">
      <div className="container-custom flex h-16 items-center justify-between gap-2 sm:gap-6">
        <Link href="/" aria-label="elpaso.fyi home" className="flex min-w-0 shrink-0 items-center gap-2 text-lg sm:text-xl">
          <LogoMark className="h-8 w-8" />
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {NAV.filter((item) => HEADER_NAV.includes(item.href)).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current(item.href)}
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors ${
                isActive(item.href) ? 'bg-sand-deep text-ink' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search the site"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sand-line text-ink hover:border-ink"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <span className="max-[359px]:hidden">
            <WeatherChip />
          </span>
          <TripLink />
          <button
            ref={toggle}
            type="button"
            onClick={() => (open ? close(false) : setOpen(true))}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border text-ink transition-colors ${
              open ? 'border-ink bg-white' : 'border-sand-line hover:border-ink'
            }`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <>
          {/* Dims the page under the menu on tablets and desktops; a tap on it closes the menu. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => close(false)}
            className="absolute inset-x-0 top-full hidden h-[calc(100dvh-4rem)] w-full cursor-default bg-ink/30 sm:block"
          />
          <div
            id="site-menu"
            ref={panel}
            className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-sand-line bg-sand motion-safe:animate-menuIn sm:h-auto sm:max-h-[calc(100dvh-4rem)] sm:shadow-lift"
          >
            <nav
              aria-label="All sections"
              className="container-custom flex flex-col gap-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:gap-4 sm:py-6"
            >
              {/* Plan a Trip: the one tool, so it leads as a wide card. */}
              <Link
                href={lead.href}
                aria-current={current(lead.href)}
                className="group flex items-center gap-3 rounded-card bg-teal px-4 py-3 text-white shadow-card transition-colors hover:bg-teal-deep [@media(max-height:620px)]:py-2.5"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <LeadIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold leading-tight">{lead.label}</span>
                  <span className="block truncate text-[13px] leading-snug text-white/85">{lead.blurb}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>

              {/* The big four. */}
              <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                {TILES.map((href) => {
                  const item = byHref(href);
                  const Icon = iconFor(href);
                  const active = isActive(href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={current(href)}
                        className={`flex h-full flex-col gap-2 rounded-card border bg-white p-3 transition-colors hover:border-ink [@media(max-height:620px)]:flex-row [@media(max-height:620px)]:gap-2 [@media(max-height:620px)]:px-2.5 [@media(max-height:620px)]:items-center [@media(max-height:620px)]:py-2.5 ${
                          active ? 'border-sun' : 'border-sand-line'
                        }`}
                      >
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl [@media(max-height:620px)]:h-8 [@media(max-height:620px)]:w-8 ${
                            active ? 'bg-sun text-white' : 'bg-teal-soft text-teal'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className={`block text-[15px] font-bold leading-tight ${active ? 'text-sun' : 'text-ink'}`}>
                            {item.label}
                          </span>
                          <span className="mt-0.5 line-clamp-1 text-xs leading-snug text-ink-faint [@media(max-height:620px)]:hidden">
                            {TILE_BLURB[href] ?? item.blurb}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Everything else, as compact rows two across. */}
              <div>
                <p className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-faint">More to explore</p>
                <ul className="grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-4 sm:gap-x-3">
                  {rest.map((item) => {
                    const Icon = iconFor(item.href);
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={current(item.href)}
                          title={item.blurb}
                          className={`flex h-11 items-center gap-2.5 rounded-xl px-2 text-[15px] font-semibold transition-colors hover:bg-sand-deep ${
                            active ? 'bg-sand-deep text-sun' : 'text-ink'
                          }`}
                        >
                          <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-sun' : 'text-teal'}`} aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex items-center gap-2 border-t border-sand-line pt-3">
                <Link
                  href="/vote"
                  aria-current={current('/vote')}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-sand-line bg-white px-2 text-sm font-bold text-ink hover:border-ink sm:flex-none"
                >
                  <Trophy className="h-4 w-4 text-gold" aria-hidden="true" />
                  Readers&apos; Choice
                </Link>
                <Link
                  href="/#newsletter"
                  className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-sun px-2 text-sm font-bold text-white hover:bg-sun-deep sm:flex-none"
                >
                  The Weekend Drop
                </Link>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
