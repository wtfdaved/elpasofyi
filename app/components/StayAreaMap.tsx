'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';

export interface AreaSpot {
  key: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
  count: number;
}

export interface Landmark {
  name: string;
  lat: number;
  lng: number;
}

/**
 * The parts of town as circles on a real map, with a few landmarks for
 * bearings. Tapping a circle picks that part of town in the stay finder.
 */
export default function StayAreaMap({
  areas,
  landmarks,
  selected,
  onSelect,
}: {
  areas: AreaSpot[];
  landmarks: Landmark[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const pick = useRef(onSelect);
  pick.current = onSelect;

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

      landmarks.forEach((m) => {
        L.circleMarker([m.lat, m.lng], { radius: 5, color: '#ffffff', weight: 2, fillColor: '#17201F', fillOpacity: 0.9 })
          .bindTooltip(m.name, { direction: 'top', className: 'stay-map-landmark' })
          .addTo(lg);
      });

      areas.forEach((a) => {
        const on = a.key === selected;
        const dim = selected !== 'all' && !on;
        L.circle([a.lat, a.lng], {
          radius: a.radius,
          color: on ? '#933620' : '#B5462A',
          weight: on ? 3 : 2,
          fillColor: '#B5462A',
          fillOpacity: on ? 0.32 : dim ? 0.06 : 0.16,
          opacity: dim ? 0.45 : 1,
        })
          .bindTooltip(`${a.name} · ${a.count}`, {
            permanent: true,
            direction: 'center',
            className: `stay-map-label${on ? ' stay-map-label-on' : ''}`,
          })
          .on('click', () => pick.current(on ? 'all' : a.key))
          .addTo(lg);
      });

      map.current.invalidateSize();
      const focus = areas.find((a) => a.key === selected);
      if (focus) {
        map.current.flyToBounds(L.latLng(focus.lat, focus.lng).toBounds(focus.radius * 2.6), { duration: 0.6, maxZoom: 15 });
      } else {
        map.current.flyToBounds(
          L.latLngBounds(areas.map((a) => [a.lat, a.lng] as [number, number])).pad(0.2),
          { duration: 0.6 },
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [areas, landmarks, selected]);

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
      aria-label="Map of the parts of El Paso to stay in. Tap a circle to see its places."
      className="relative z-0 h-[16rem] w-full overflow-hidden rounded-2xl border border-sand-line bg-sand-deep sm:h-[22rem]"
    />
  );
}
