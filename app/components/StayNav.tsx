'use client';

import { useEffect, useRef, useState } from 'react';

export type StayNavItem = { id: string; label: string };

/**
 * The sticky "on this page" bar under the site header on /stay. It marks the
 * section you are reading and keeps that link in view on a phone.
 */
export default function StayNav({ items }: { items: StayNavItem[] }) {
  const [active, setActive] = useState('');
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ids = items.map((i) => i.id);
    const onScroll = () => {
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 150) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items]);

  // On a phone the bar scrolls sideways: bring the current link into view.
  useEffect(() => {
    const list = row.current;
    const link = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!list || !link) return;
    const left = link.offsetLeft;
    const right = left + link.offsetWidth;
    if (left < list.scrollLeft || right > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 20), behavior: 'smooth' });
    }
  }, [active]);

  return (
    <nav aria-label="On this page" className="sticky top-16 z-40 border-b border-sand-line bg-sand/95 backdrop-blur">
      <div ref={row} className="container-custom flex gap-1 overflow-x-auto py-1.5 [scrollbar-width:none]">
        {items.map((i) => {
          const on = i.id === active;
          return (
            <a
              key={i.id}
              data-id={i.id}
              href={`#${i.id}`}
              aria-current={on ? 'location' : undefined}
              className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-bold transition-colors ${
                on ? 'bg-ink text-white' : 'text-ink-soft hover:bg-white hover:text-ink'
              }`}
            >
              {i.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
