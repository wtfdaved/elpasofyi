'use client';

import { useEffect } from 'react';
import NearMeButton from './NearMeButton';
import { awayLabel, milesApart, useNearMe } from '../lib/use-near-me';

/**
 * Closest-first for a list the server already drew. Each card carries
 * data-lat and data-lng; this only changes the cards' visual order (CSS
 * order) and fills in the miles, so the page itself never changes shape.
 * Cards without a pin keep their place at the end.
 */
export default function NearMeSort({ className = 'mb-2' }: { className?: string }) {
  const { status, me, ask, off, far } = useNearMe();

  useEffect(() => {
    const list = document.querySelector<HTMLElement>('[data-near-list]');
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-near-item]'));
    if (!me) {
      list.classList.remove('near-on');
      items.forEach((el) => {
        el.style.order = '';
        const m = el.querySelector('[data-near-miles]');
        if (m) m.textContent = '';
      });
      return;
    }
    list.classList.add('near-on');
    const ranked = items
      .map((el) => {
        const lat = Number(el.dataset.lat);
        const lng = Number(el.dataset.lng);
        const mi = el.dataset.lat ? milesApart(me, { lat, lng }) : Infinity;
        return { el, mi };
      })
      .sort((a, b) => a.mi - b.mi);
    ranked.forEach(({ el, mi }, i) => {
      el.style.order = String(i);
      const m = el.querySelector('[data-near-miles]');
      if (m) m.textContent = Number.isFinite(mi) ? ` · ${awayLabel(mi)}` : '';
    });
  }, [me]);

  return <NearMeButton status={status} far={far} onAsk={ask} onOff={off} className={className} />;
}
