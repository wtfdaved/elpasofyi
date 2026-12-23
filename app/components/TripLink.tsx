'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useTrip } from '../lib/trip';

export default function TripLink({ className = '' }: { className?: string }) {
  const { ids, ready } = useTrip();
  const n = ready ? ids.length : 0;
  return (
    <Link
      href="/trip"
      className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl bg-teal-soft px-3 sm:px-4 text-sm font-bold text-teal hover:bg-teal hover:text-white ${className}`}
    >
      <Heart className="h-4 w-4" fill={n ? 'currentColor' : 'none'} />
      My trip{n ? ` · ${n}` : ''}
    </Link>
  );
}
