'use client';

import { useEffect, useRef } from 'react';
import { SITE } from '../content/site';

type AdPlace = keyof typeof SITE.adsense.slots;

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * One Google AdSense display unit, labeled "Advertisement" and kept apart from
 * our own content. It draws nothing until its unit ID is filled in under
 * SITE.adsense.slots (made in AdSense once the site is approved), so there are
 * never empty boxes. If Google has no ad to show, the whole block hides itself
 * (AdSense marks the unit data-ad-status="unfilled"; globals.css hides it).
 *
 * Never place this on a page about cannabis or dispensaries: AdSense does not
 * allow ads there.
 */
export default function AdSlot({ place, className = '' }: { place: AdPlace; className?: string }) {
  const client = SITE.adsense.client as string;
  const slot = SITE.adsense.slots[place] as string;
  const pushed = useRef(false);

  useEffect(() => {
    if (!client || !slot || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, [client, slot]);

  if (!client || !slot) return null;

  return (
    <aside aria-label="Advertisement" className={`epfyi-ad max-w-prose ${className}`}>
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-ink-faint">Advertisement</p>
      <ins
        className="adsbygoogle mt-2 block overflow-hidden rounded-card"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
