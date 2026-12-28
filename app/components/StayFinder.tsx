'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowDown, BedDouble, Check, ExternalLink, Home, RotateCcw, Sparkles, Tent, Users } from 'lucide-react';
import { FEATURE_LABEL, TRIPS, WHO, type Feature, type Who } from '../content/stay-finder';
import type { AreaSpot, Landmark } from './StayAreaMap';

const StayAreaMap = dynamic(() => import('./StayAreaMap'), {
  ssr: false,
  loading: () => <div className="h-[16rem] w-full rounded-2xl border border-sand-line bg-sand-deep sm:h-[22rem]" />,
});

/** One place to stay, flattened from stays.ts and partner-stays.ts on the server. */
export interface FinderStay {
  id: string;
  name: string;
  kind: 'hotel' | 'house' | 'trailer';
  area: string;
  bestFor: string;
  sleeps?: number;
  features: Feature[];
  /** $ to $$$ for the places we wrote up ourselves. */
  price?: string;
  /** The booking or listing link, exactly as the rest of the site uses it. */
  link?: { href: string; label: string; sponsored: boolean };
}

export interface FinderArea {
  key: string;
  /** The anchor of its section on /stay. */
  id: string;
  name: string;
  bestFor: string;
  around: string;
}

type Kind = 'any' | 'hotel' | 'house';
const NEEDS: Feature[] = ['pets', 'pool', 'breakfast', 'shuttle', 'kitchen'];
const SHOW = 6;

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`pill shrink-0 snap-start whitespace-nowrap ${on ? 'pill-on' : ''}`}
    >
      {on && <Check aria-hidden className="h-4 w-4" />}
      {children}
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-5 min-w-0 first:mt-0">
      <legend className="text-sm font-extrabold text-ink">{label}</legend>
      <div className="no-scrollbar -mx-5 mt-2 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {children}
      </div>
    </fieldset>
  );
}

const KIND_ICON = { hotel: BedDouble, house: Home, trailer: Tent };

function Result({ stay, area, pick }: { stay: FinderStay; area?: FinderArea; pick: boolean }) {
  const Icon = KIND_ICON[stay.kind];
  return (
    <li className={`flex gap-4 rounded-2xl border bg-white p-4 sm:p-5 ${pick ? 'border-sun shadow-card' : 'border-sand-line'}`}>
      <span aria-hidden className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-deep sm:flex">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold">
          {pick && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-white">
              <Sparkles className="h-3 w-3" /> Our pick
            </span>
          )}
          <span className="uppercase tracking-wide text-sun">{area?.name}</span>
          <span className="text-ink-faint">· {stay.bestFor}</span>
          {stay.price && <span className="ml-auto text-ink-faint">{stay.price}</span>}
        </div>
        <p className="mt-1 font-extrabold leading-snug text-ink">{stay.name}</p>
        {(stay.features.length > 0 || stay.sleeps) && (
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="What it has">
            {stay.sleeps && (
              <li className="inline-flex items-center gap-1 rounded-full bg-sand-deep px-2 py-0.5 text-[0.7rem] font-bold text-ink-soft">
                <Users className="h-3 w-3" /> Sleeps {stay.sleeps}
              </li>
            )}
            {stay.features
              .filter((f) => !(stay.kind === 'house' && f === 'kitchen'))
              .map((f) => (
                <li key={f} className="rounded-full bg-sand-deep px-2 py-0.5 text-[0.7rem] font-bold text-ink-soft">
                  {FEATURE_LABEL[f]}
                </li>
              ))}
          </ul>
        )}
        {stay.link?.sponsored && (
          <p className="mt-3 text-[0.7rem] leading-snug text-ink-faint">We may earn a commission if you book.</p>
        )}
        <div className={`${stay.link?.sponsored ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-x-4 gap-y-2`}>
          {stay.link && (
            <a
              href={stay.link.href}
              target="_blank"
              rel={stay.link.sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
              className="btn-base rounded-xl bg-teal px-4 py-2.5 text-white hover:bg-teal-deep"
            >
              {stay.link.label} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <a href={`#${stay.id}`} className="text-sm font-bold text-ink-soft hover:text-teal">
            More about it
          </a>
        </div>
      </div>
    </li>
  );
}

/**
 * "Find your stay": what the trip is, who is coming and what you need, plus a
 * map of the parts of town. Everything filters at once, and the choice is kept
 * in the address so it can be shared.
 */
export default function StayFinder({
  stays,
  areas,
  spots,
  landmarks,
  note,
}: {
  stays: FinderStay[];
  areas: FinderArea[];
  spots: Omit<AreaSpot, 'count'>[];
  landmarks: Landmark[];
  note: string;
}) {
  const [trip, setTrip] = useState('');
  const [area, setArea] = useState('all');
  const [who, setWho] = useState<Who>('any');
  const [kind, setKind] = useState<Kind>('any');
  const [needs, setNeeds] = useState<Feature[]>([]);
  const [all, setAll] = useState(false);

  // Read a shared choice from the address once, then keep the address in step.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = TRIPS.find((x) => x.key === q.get('trip'));
    if (t) setTrip(t.key);
    const a = q.get('area');
    if (a && areas.some((x) => x.key === a)) setArea(a);
    else if (t) setArea(t.area);
    const w = q.get('who');
    if (w === 'family' || w === 'group') setWho(w);
    const k = q.get('type');
    if (k === 'hotel' || k === 'house') setKind(k);
    const n = (q.get('need') ?? '').split(',').filter((x): x is Feature => (NEEDS as string[]).includes(x));
    if (n.length) setNeeds(n);
    setReady(true);
  }, [areas]);

  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams(window.location.search);
    const set = (k: string, v: string) => (v ? q.set(k, v) : q.delete(k));
    set('trip', trip);
    set('area', area === 'all' ? '' : area);
    set('who', who === 'any' ? '' : who);
    set('type', kind === 'any' ? '' : kind);
    set('need', needs.join(','));
    const s = q.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`);
  }, [ready, trip, area, who, kind, needs]);

  const chosenTrip = TRIPS.find((t) => t.key === trip);
  const areaOf = (key: string) => areas.find((a) => a.key === key);

  // Everything except the part of town, so the map can count what each part has.
  const fits = useMemo(
    () =>
      stays.filter((s) => {
        if (kind === 'hotel' && s.kind !== 'hotel') return false;
        if (kind === 'house' && s.kind !== 'house') return false;
        if (who === 'group' && !(s.kind === 'house' && (s.sleeps ?? 0) >= 8)) return false;
        if (who === 'family' && !(s.kind === 'house' || s.features.includes('pool') || s.features.includes('suites'))) return false;
        return needs.every((n) => s.features.includes(n));
      }),
    [stays, kind, who, needs],
  );

  const inArea = area === 'all' ? fits : fits.filter((s) => s.area === area);
  const sorted = [...inArea].sort((a, b) => Number(b.id === chosenTrip?.pick) - Number(a.id === chosenTrip?.pick));
  const shown = all ? sorted : sorted.slice(0, SHOW);
  const elsewhere = area !== 'all' && inArea.length === 0 ? fits.length : 0;

  const counted = useMemo(
    () => spots.map((s) => ({ ...s, count: fits.filter((x) => x.area === s.key).length })),
    [spots, fits],
  );

  const pickTrip = (key: string) => {
    const t = TRIPS.find((x) => x.key === key);
    if (!t || trip === key) {
      setTrip('');
      setArea('all');
    } else {
      setTrip(key);
      setArea(t.area);
    }
    setAll(false);
  };
  const pickArea = (key: string) => {
    setArea(key);
    setAll(false);
  };
  const toggle = (f: Feature) => {
    setNeeds((n) => (n.includes(f) ? n.filter((x) => x !== f) : [...n, f]));
    setAll(false);
  };
  const reset = () => {
    setTrip('');
    setArea('all');
    setWho('any');
    setKind('any');
    setNeeds([]);
    setAll(false);
  };
  const touched = trip || area !== 'all' || who !== 'any' || kind !== 'any' || needs.length > 0;
  const shownArea = areaOf(area);

  return (
    <section id="finder" className="scroll-mt-32" aria-labelledby="finder-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Stay finder</p>
          <h2 id="finder-h" className="mt-1 text-2xl sm:text-3xl">
            Find the right part of town, then the right place
          </h2>
        </div>
        {touched && (
          <button type="button" onClick={reset} className="flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-teal">
            <RotateCcw className="h-4 w-4" /> Start over
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="min-w-0 rounded-xl2 border border-sand-line bg-white p-5 sm:p-6">
          <Row label="What brings you to El Paso?">
            {TRIPS.map((t) => (
              <Pill key={t.key} on={trip === t.key} onClick={() => pickTrip(t.key)}>
                {t.label}
              </Pill>
            ))}
          </Row>
          <Row label="Who is coming?">
            {WHO.map((w) => (
              <Pill key={w.key} on={who === w.key} onClick={() => setWho(w.key)}>
                {w.label}
              </Pill>
            ))}
          </Row>
          <Row label="Hotel or a whole house?">
            {(
              [
                ['any', 'Either'],
                ['hotel', 'Hotel'],
                ['house', 'Whole house'],
              ] as [Kind, string][]
            ).map(([k, label]) => (
              <Pill key={k} on={kind === k} onClick={() => setKind(k)}>
                {label}
              </Pill>
            ))}
          </Row>
          <Row label="Must have">
            {NEEDS.map((f) => (
              <Pill key={f} on={needs.includes(f)} onClick={() => toggle(f)}>
                {FEATURE_LABEL[f]}
              </Pill>
            ))}
          </Row>
        </div>

        <div className="min-w-0">
          <StayAreaMap areas={counted} landmarks={landmarks} selected={area} onSelect={pickArea} />
          <div className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Parts of town">
            <Pill on={area === 'all'} onClick={() => pickArea('all')}>
              All of El Paso · {fits.length}
            </Pill>
            {counted.map((s) => (
              <Pill key={s.key} on={area === s.key} onClick={() => pickArea(s.key)}>
                {s.name} · {s.count}
              </Pill>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-faint">
            Circles show roughly where each part of town’s places are. Tap one to see them. Dots are landmarks.
          </p>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8" aria-live="polite">
        {chosenTrip && shownArea && shownArea.key === chosenTrip.area && (
          <div className="mb-5 rounded-xl2 bg-ink p-5 text-white sm:p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-gold">For {chosenTrip.label.toLowerCase()}</p>
            <p className="mt-1 text-xl font-extrabold">Stay {shownArea.key === 'airport' ? 'near the airport' : shownArea.key === 'sunland' ? 'in Sunland Park' : shownArea.key === 'utep' ? 'by UTEP' : shownArea.key === 'downtown' ? 'downtown' : `on the ${shownArea.name}`}</p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">{chosenTrip.why}</p>
            <a href={`#${shownArea.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-gold hover:text-white">
              Read about {shownArea.name} <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-xl font-extrabold">
            {inArea.length === 0
              ? 'Nothing here fits all of that'
              : `${inArea.length} ${inArea.length === 1 ? 'place fits' : 'places fit'}${shownArea ? ` in ${shownArea.name}` : ''}`}
          </h3>
          {shownArea && <p className="text-sm text-ink-faint">Getting around: {shownArea.around}</p>}
        </div>

        {inArea.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-sand-line bg-white p-5 text-sm text-ink-soft">
            {elsewhere > 0 ? (
              <>
                {elsewhere} {elsewhere === 1 ? 'place fits' : 'places fit'} in other parts of town.{' '}
                <button type="button" onClick={() => pickArea('all')} className="font-bold text-teal underline underline-offset-4">
                  See them
                </button>
              </>
            ) : (
              <>
                Try changing a filter.{' '}
                <button type="button" onClick={reset} className="font-bold text-teal underline underline-offset-4">
                  Start over
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            <p className="mt-2 max-w-prose text-xs leading-relaxed text-ink-faint">{note}</p>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {shown.map((s) => (
                <Result key={s.id} stay={s} area={areaOf(s.area)} pick={s.id === chosenTrip?.pick} />
              ))}
            </ul>
            {sorted.length > SHOW && (
              <button type="button" onClick={() => setAll((x) => !x)} className="btn-secondary mt-4">
                {all ? 'Show fewer' : `Show all ${sorted.length}`}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
