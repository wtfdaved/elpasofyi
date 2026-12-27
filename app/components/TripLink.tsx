'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useTrip } from '../lib/trip';

/**
 * "My trip" in the header. On phones it is just the heart (with a count once
 * something is saved), so the header row never runs off the screen.
 */
export default function TripLink({ className = '' }: { className?: string }) {
  const { ids, ready } = useTrip();
  const n = ready ? ids.length : 0;
  return (
    <Link
      href="/trip"
      aria-label={n ? `My trip, ${n} saved` : 'My trip'}
      className={`relative inline-flex h-11 min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-soft px-0 text-sm font-bold text-teal hover:bg-teal hover:text-white sm:px-4 ${className}`}
    >
      <Heart className="h-5 w-5 sm:h-4 sm:w-4" fill={n ? 'currentColor' : 'none'} aria-hidden="true" />
      <span className="hidden sm:inline" aria-hidden="true">
        My trip{n ? ` · ${n}` : ''}
      </span>
      {n > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sun px-1 text-[11px] font-bold leading-none text-white ring-2 ring-sand sm:hidden"
        >
          {n}
        </span>
      )}
    </Link>
  );
}
