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
 * dot. Tapping any dot makes it the pick. Places that share an address share one
 * dot, and tapping it lists them so you can pick one.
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

      // Places at the same address share one marker that lists them all, so no dot hides another.
      const groups = new Map<string, EatSpot[]>();
      spots.forEach((s) => {
        const key = `${s.lat.toFixed(5)},${s.lng.toFixed(5)}`;
        const group = groups.get(key);
        if (group) group.push(s);
        else groups.set(key, [s]);
      });

      // A small list of the places at one marker, each a button that makes it the pick.
      const listFor = (group: EatSpot[]) => {
        const box = document.createElement('div');
        const title = document.createElement('p');
        title.textContent = `${group.length} places at this address`;
        title.style.cssText = 'margin:0 0 6px;font-weight:700;font-size:12px;';
        box.appendChild(title);
        group.forEach((s) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = s.name;
          btn.style.cssText =
            'display:block;width:100%;text-align:left;padding:4px 0;font-size:13px;font-weight:600;color:#0B6B6A;background:none;border:0;cursor:pointer;';
          if (s.slug === picked) btn.style.color = '#B5462A';
          btn.addEventListener('click', () => {
            map.current?.closePopup();
            pick.current(s.slug);
          });
          box.appendChild(btn);
        });
        return box;
      };

      let chosenGroup: EatSpot[] | null = null;
      groups.forEach((group) => {
        if (group.some((s) => s.slug === picked)) {
          chosenGroup = group;
          return;
        }
        const [first] = group;
        const marker = L.circleMarker([first.lat, first.lng], {
          radius: group.length > 1 ? 9 : 7,
          color: '#ffffff',
          weight: 2,
          fillColor: '#0B6B6A',
          fillOpacity: 0.9,
        }).bindTooltip(group.map((s) => s.name).join(' · '), { direction: 'top', className: 'stay-map-landmark' });
        if (group.length > 1) marker.bindPopup(() => listFor(group));
        else marker.on('click', () => pick.current(first.slug));
        marker.addTo(lg);
      });
      const chosen = spots.find((s) => s.slug === picked);
      if (chosen) {
        const group = (chosenGroup as EatSpot[] | null) ?? [chosen];
        const label = group.length > 1 ? `${chosen.name} + ${group.length - 1} more here` : chosen.name;
        const marker = L.circleMarker([chosen.lat, chosen.lng], { radius: 13, color: '#ffffff', weight: 3, fillColor: '#B5462A', fillOpacity: 1 })
          .bindTooltip(label, { direction: 'top', permanent: true, className: 'stay-map-label stay-map-label-on' });
        if (group.length > 1) marker.bindPopup(() => listFor(group));
        marker.addTo(lg);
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
      aria-label="Map of the places that fit what you picked. Tap a dot to make it your pick. A dot with several places at one address lists them."
      className="relative z-0 h-[16rem] w-full overflow-hidden rounded-2xl border border-sand-line bg-sand-deep sm:h-[22rem]"
    />
  );
}
