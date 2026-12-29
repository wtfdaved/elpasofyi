'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * The visitor's saved trip. Kept only in this browser (localStorage), never
 * sent anywhere. Items are listing ids like `do/la-nube` or `eat/l-and-j-cafe`.
 */
const KEY = 'epfyi-trip-v1';
const EVENT = 'epfyi-trip-change';

function read(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Private mode or storage full: saving just does not stick.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useTrip() {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    const cur = read();
    write(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }, []);

  const clear = useCallback(() => write([]), []);

  /** Adds every id not already saved, keeping the saved order first. */
  const addAll = useCallback((more: string[]) => {
    const cur = read();
    write([...cur, ...more.filter((id) => !cur.includes(id))]);
  }, []);

  return { ids, ready, has: (id: string) => ids.includes(id), toggle, clear, addAll };
}

/** The longest list a share link carries, so a link stays short enough to text. */
export const SHARE_MAX = 40;

/**
 * A share link for a list of saved ids: /trip#list=do/la-nube,eat/l-and-j-cafe
 * The list rides after the #, which browsers never send to a server or to
 * analytics, so the places someone saved stay between them and the person
 * they send it to.
 */
export function shareUrl(base: string, ids: string[]): string {
  return `${base}/trip#list=${ids.slice(0, SHARE_MAX).map(encodeURIComponent).join(',')}`;
}

/**
 * The ids in a share link, from #list= (new links) or ?list= (older links),
 * keeping only ones that look like listing ids we still have.
 */
export function parseShared(search: string, known: (id: string) => boolean, hash = ''): string[] {
  const raw = new URLSearchParams(hash.replace(/^#/, '')).get('list') ?? new URLSearchParams(search).get('list');
  if (!raw) return [];
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const id = part.trim();
    if (/^(do|eat)\/[a-z0-9-]+$/.test(id) && known(id) && !out.includes(id)) out.push(id);
    if (out.length >= SHARE_MAX) break;
  }
  return out;
}
