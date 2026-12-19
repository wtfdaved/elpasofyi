'use client';

import { Heart } from 'lucide-react';
import { useTrip } from '../lib/trip';

export default function SaveButton({ id, name, compact = false }: { id: string; name: string; compact?: boolean }) {
  const { has, toggle, ready } = useTrip();
  const saved = ready && has(id);
  const label = saved ? `Remove ${name} from my trip` : `Save ${name} to my trip`;

  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(id);
        }}
        aria-pressed={saved}
        aria-label={label}
        title={label}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-colors ${
          saved ? 'border-sun text-sun' : 'border-sand-line text-ink-soft hover:border-sun hover:text-sun'
        }`}
      >
        <Heart className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={saved}
      className={`pill ${saved ? 'border-sun bg-sun text-white hover:border-sun-deep' : ''}`}
    >
      <Heart className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Saved to my trip' : 'Save to my trip'}
    </button>
  );
}
