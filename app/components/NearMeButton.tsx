'use client';

import { LocateFixed, X } from 'lucide-react';
import type { NearStatus } from '../lib/use-near-me';

/** The "Closest to me" button and its one-line status, shared by every list that can sort by distance. */
export default function NearMeButton({
  status,
  far,
  onAsk,
  onOff,
  className = '',
}: {
  status: NearStatus;
  far: boolean;
  onAsk: () => void;
  onOff: () => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      {status === 'on' ? (
        <button type="button" onClick={onOff} className="chip chip-active inline-flex items-center gap-1.5" aria-pressed="true">
          <LocateFixed aria-hidden className="h-3.5 w-3.5" /> Closest to me first <X aria-hidden className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onAsk}
          disabled={status === 'asking'}
          className="chip inline-flex items-center gap-1.5 hover:border-sun hover:text-sun disabled:opacity-60"
          aria-pressed="false"
        >
          <LocateFixed aria-hidden className="h-3.5 w-3.5" /> {status === 'asking' ? 'Finding you…' : 'Sort by closest to me'}
        </button>
      )}
      <p className="text-xs text-ink-faint" aria-live="polite">
        {status === 'on' && far && 'You look far from El Paso, so distances are from where you are now. '}
        {status === 'on' && 'Straight-line miles. Your location stays on this page and is not saved.'}
        {status === 'denied' && 'Location is turned off for this site in your browser, so the list stays in its usual order.'}
        {status === 'unavailable' && 'Your browser could not find your location just now. Try again in a moment.'}
        {status === 'idle' && 'Uses your location on this page only. Nothing is saved or sent to us.'}
      </p>
    </div>
  );
}
