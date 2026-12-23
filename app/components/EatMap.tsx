'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';

export interface EatSpot {
  slug: string;
  name: string;
  lat: number;
  lng: number;
}

/**
 * The places that fit the picker, as dots on a real map. The pick is the big
 * dot. Tapping any dot makes it the pick.
 */
export default function EatMap({
  spots,
  picked,
  onPick,
}: {
  spots: EatSpot[];
  picked: string;
  onPick: (slug: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const pick = useRef(onPick);
  pick.current = onPick;
  const lastSet = useRef('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !el.current) return;
      if (!map.current) {
        map.current = L.map(el.current, { scrollWheelZoom: false, zoomSnap: 0.5 }).setView([31.79, -106.43], 10.5);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map.current);
        layer.current = L.layerGroup().addTo(map.current);
      }
      const lg = layer.current!;
      lg.clearLayers();

      const others = spots.filter((s) => s.slug !== picked);
      const chosen = spots.find((s) => s.slug === picked);
      others.forEach((s) => {
        L.circleMarker([s.lat, s.lng], { radius: 7, color: '#ffffff', weight: 2, fillColor: '#0B6B6A', fillOpacity: 0.9 })
          .bindTooltip(s.name, { direction: 'top', className: 'stay-map-landmark' })
          .on('click', () => pick.current(s.slug))
          .addTo(lg);
      });
      if (chosen) {
        L.circleMarker([chosen.lat, chosen.lng], { radius: 13, color: '#ffffff', weight: 3, fillColor: '#B5462A', fillOpacity: 1 })
          .bindTooltip(chosen.name, { direction: 'top', permanent: true, className: 'stay-map-label stay-map-label-on' })
          .addTo(lg);
      }

      map.current.invalidateSize();
      // Move the map only when the set of dots or the pick changes, not on every render.
      const key = `${picked}|${spots.map((s) => s.slug).join(',')}`;
      if (key === lastSet.current) return;
      lastSet.current = key;
      if (chosen) {
        map.current.flyTo([chosen.lat, chosen.lng], Math.max(map.current.getZoom(), 12.5), { duration: 0.6 });
      } else if (spots.length > 0) {
        map.current.flyToBounds(L.latLngBounds(spots.map((s) => [s.lat, s.lng] as [number, number])).pad(0.15), {
          duration: 0.6,
          maxZoom: 14,
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [spots, picked]);

  useEffect(
    () => () => {
      map.current?.remove();
      map.current = null;
    },
    [],
  );

  return (
    <div
      ref={el}
      role="region"
      aria-label="Map of the places that fit what you picked. Tap a dot to make it your pick."
      className="relative z-0 h-[16rem] w-full overflow-hidden rounded-2xl border border-sand-line bg-sand-deep sm:h-[22rem]"
    />
  );
}
