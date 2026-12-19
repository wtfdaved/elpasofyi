'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';

export interface MapPin {
  key: string;
  group: 'eat' | 'do' | 'stay';
  name: string;
  kind: string;
  href: string;
  address: string;
  lat: number;
  lng: number;
}

const LABELS: Record<MapPin['group'], string> = { eat: 'Eat & Drink', do: 'Things to Do', stay: 'Hotels' };

type GroupId = 'all' | MapPin['group'];

const COLORS: Record<MapPin['group'], string> = { eat: '#B5462A', do: '#0B6B6A', stay: '#17201F' };

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export default function MapView({
  pins,
  heightClass = 'h-[32rem] sm:h-[38rem]',
  showLegend = true,
}: {
  pins: MapPin[];
  heightClass?: string;
  showLegend?: boolean;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const [group, setGroup] = useState<GroupId>('all');

  const groups = useMemo(() => (Object.keys(LABELS) as MapPin['group'][]).filter((g) => pins.some((p) => p.group === g)), [pins]);
  const shown = useMemo(() => (group === 'all' ? pins : pins.filter((p) => p.group === group)), [pins, group]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !el.current) return;
      if (!map.current) {
        map.current = L.map(el.current, { scrollWheelZoom: false }).setView([31.78, -106.45], 11);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map.current);
        layer.current = L.layerGroup().addTo(map.current);
      }
      const lg = layer.current!;
      lg.clearLayers();
      shown.forEach((p) => {
        L.circleMarker([p.lat, p.lng], {
          radius: p.group === 'stay' ? 10 : 8,
          color: '#ffffff',
          weight: 2,
          fillColor: COLORS[p.group],
          fillOpacity: 0.95,
        })
          .bindPopup(
            `<strong><a href="${p.href}">${escapeHtml(p.name)}</a></strong><br><span>${escapeHtml(p.kind)}</span><br><small>${escapeHtml(p.address)}</small>`,
          )
          .addTo(lg);
      });
      if (shown.length) {
        map.current.fitBounds(L.latLngBounds(shown.map((p) => [p.lat, p.lng] as [number, number])), { padding: [30, 30], maxZoom: 14 });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [shown]);

  useEffect(
    () => () => {
      map.current?.remove();
      map.current = null;
    },
    [],
  );

  return (
    <div>
      {(groups.length > 1 || showLegend) && (
        <div className="flex flex-wrap items-center gap-2">
          {groups.length > 1 &&
            (['all', ...groups] as GroupId[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`pill ${group === g ? 'pill-on' : ''}`}
                aria-pressed={group === g}
              >
                {g === 'all' ? 'Everything' : LABELS[g]}
              </button>
            ))}
          {showLegend && (
            <span className="ml-auto flex items-center gap-4 text-sm text-ink-faint">
              {groups.map((g) => (
                <span key={g} className="flex items-center gap-1.5">
                  <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: COLORS[g] }} /> {LABELS[g]}
                </span>
              ))}
            </span>
          )}
        </div>
      )}
      <div
        ref={el}
        role="region"
        aria-label="Map of El Paso places and things to do"
        className={`relative z-0 mt-5 w-full overflow-hidden rounded-2xl border border-sand-line ${heightClass}`}
      />
    </div>
  );
}
