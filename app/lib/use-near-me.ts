'use client';

import { useCallback, useState } from 'react';

/**
 * "Closest to me first." Asks the browser for the reader's location once, on a
 * tap, and keeps it in this page only. Nothing is sent to a server or saved,
 * so a reload forgets it.
 */

export type NearStatus = 'idle' | 'asking' | 'on' | 'denied' | 'unavailable';

export interface Spot {
  lat: number;
  lng: number;
}

/** Downtown El Paso, to tell a reader who is far away that distances start from them. */
const EL_PASO: Spot = { lat: 31.7587, lng: -106.4869 };

/** Straight-line miles between two points. Driving is always farther. */
export function milesApart(a: Spot, b: Spot): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "0.4 mi away", "12 mi away" */
export function awayLabel(mi: number): string {
  if (mi < 0.1) return 'Right here';
  return `${mi < 9.95 ? mi.toFixed(1) : Math.round(mi)} mi away`;
}

export function useNearMe() {
  const [status, setStatus] = useState<NearStatus>('idle');
  const [me, setMe] = useState<Spot | null>(null);

  const ask = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable');
      return;
    }
    setStatus('asking');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus('on');
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: false, maximumAge: 5 * 60_000, timeout: 15_000 },
    );
  }, []);

  const off = useCallback(() => {
    setStatus('idle');
    setMe(null);
  }, []);

  const far = me ? milesApart(me, EL_PASO) > 60 : false;
  return { status, me, ask, off, far };
}
