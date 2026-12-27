'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { HEADER_NAV, NAV } from '../content/site';
import TripLink from './TripLink';
import WeatherChip from './WeatherChip';
import { LogoMark, Wordmark } from './Logo';

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Any navigation closes the mobile sheet.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-sand-line bg-sand/95 backdrop-blur">
      <div className="container-custom flex h-16 items-center justify-between gap-3 sm:gap-6">
        <Link href="/" aria-label="elpaso.fyi home" className="flex shrink-0 items-center gap-2 text-lg sm:text-xl">
          <LogoMark className="h-8 w-8" />
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {NAV.filter((item) => HEADER_NAV.includes(item.href)).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors ${
                isActive(item.href) ? 'bg-sand-deep text-ink' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search the site"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-line text-ink hover:border-ink"
          >
            <Search className="h-5 w-5" />
          </Link>
          <WeatherChip />
          <TripLink />

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-line text-ink hover:border-ink"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-sand-line bg-sand">
          <nav className="container-custom grid py-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-8" aria-label="All sections">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col gap-0.5 border-b border-sand-line/60 py-3"
              >
                <span className={`text-base font-bold ${isActive(item.href) ? 'text-sun' : 'text-ink'}`}>
                  {item.label}
                </span>
                <span className="text-xs text-ink-faint">{item.blurb}</span>
              </Link>
            ))}
            <Link href="/#newsletter" className="btn-primary mt-4 self-start">
              The Weekend Drop
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
