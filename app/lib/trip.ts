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

  return { ids, ready, has: (id: string) => ids.includes(id), toggle, clear };
}
