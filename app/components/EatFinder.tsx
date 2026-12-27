'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import NearMeButton from './NearMeButton';
import { awayLabel, milesApart, useNearMe } from '../lib/use-near-me';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Check, ChevronDown, Dices, ExternalLink, Map as MapIcon, RotateCcw, Share2, Shuffle, SlidersHorizontal, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { EatSpot } from './EatMap';

const EatMap = dynamic(() => import('./EatMap'), {
  ssr: false,
  loading: () => <div className="h-[16rem] w-full rounded-2xl border border-sand-line bg-sand-deep sm:h-[22rem]" />,
});

/** One place, flattened on the server so the picker gets plain data. */
export interface FinderPlace {
  slug: string;
  name: string;
  kind: string;
  /** Its part of town: an EatArea key, or '' for places all over town. */
  area: string;
  areaText: string;
  price: '$' | '$$' | '$$$';
  meals: string[];
  perks: string[];
  blurb: string;
  order?: string;
  canon?: boolean;
  /** The cravings it answers. */
  want: string[];
  maps: string;
  lat?: number;
  lng?: number;
}

type When = 'any' | 'breakfast' | 'lunch' | 'dinner' | 'late';
type Price = 'any' | '$' | '$$' | '$$$';
type Extra = 'veg' | 'kids' | 'patio' | 'classic';

const WHEN: [When, string][] = [
  ['any', 'Any time'],
  ['breakfast', 'Breakfast'],
  ['lunch', 'Lunch'],
  ['dinner', 'Dinner'],
  ['late', 'Open late'],
];
const PRICES: [Price, string][] = [
  ['any', 'Any price'],
  ['$', '$ Cheap eats'],
  ['$$', '$$ Mid-range'],
  ['$$$', '$$$ Splurge'],
];
const EXTRAS: [Extra, string][] = [
  ['veg', 'Vegetarian choices'],
  ['kids', 'Good with kids'],
  ['patio', 'Patio'],
  ['classic', 'El Paso classics'],
];
const PERK_LABEL: Record<string, string> = {
  veg: 'Vegetarian choices',
  kids: 'Good with kids',
  patio: 'Patio',
  cash: 'Cash only',
  takeout: 'Takeout only',
};
const MEAL_LABEL: Record<string, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', late: 'Open late' };
const SHOW = 8;

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`pill min-h-[40px] shrink-0 snap-start gap-1.5 whitespace-nowrap px-3.5 text-[0.8125rem] sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-sm ${on ? 'pill-on' : ''}`}
    >
      {on && <Check aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
      {children}
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    // min-w-0: a fieldset is as wide as its content by default, which pushed the page sideways on phones.
    <fieldset className="mt-4 min-w-0 first:mt-0 sm:mt-5">
      <legend className="text-[0.8125rem] font-extrabold text-ink sm:text-sm">{label}</legend>
      {/* On phones a row swipes inside the card, with a soft fade at the right edge; wider screens wrap. */}
      <div className="no-scrollbar -mx-4 mt-1 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-1 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] sm:mx-0 sm:mt-2 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0 sm:[mask-image:none]">
        {children}
      </div>
    </fieldset>
  );
}

function Marks({ place }: { place: FinderPlace }) {
  const marks = [...place.meals.map((m) => MEAL_LABEL[m]), ...place.perks.map((p) => PERK_LABEL[p])].filter(Boolean);
  if (!marks.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Good for">
      {marks.map((m) => (
        <li key={m} className="rounded-full bg-sand-deep px-2.5 py-0.5 text-[0.7rem] font-bold text-ink-soft">
          {m}
        </li>
      ))}
    </ul>
  );
}

/**
 * "What should I eat?" Pick what you feel like, when, how much and where,
 * then let it choose one place at random from what fits, as many times as you
 * like. The choice lives in the address, so a pick can be shared.
 */
export default function EatFinder({
  places,
  cravings,
  areas,
}: {
  places: FinderPlace[];
  cravings: { key: string; label: string }[];
  areas: { key: string; name: string; id: string }[];
}) {
  const [want, setWant] = useState('');
  const [when, setWhen] = useState<When>('any');
  const [price, setPrice] = useState<Price>('any');
  const [area, setArea] = useState('all');
  const [extras, setExtras] = useState<Extra[]>([]);
  const [pick, setPick] = useState('');
  const [all, setAll] = useState(false);
  const [shared, setShared] = useState(false);
  const [more, setMore] = useState(false);
  const seen = useRef<string[]>([]);
  const card = useRef<HTMLDivElement>(null);

  // Read a shared choice from the address once, then keep the address in step.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const w = q.get('want');
    if (w && cravings.some((c) => c.key === w)) setWant(w);
    const t = q.get('when') as When | null;
    if (t && WHEN.some(([k]) => k === t)) setWhen(t);
    const p = q.get('price') as Price | null;
    if (p && PRICES.some(([k]) => k === p)) setPrice(p);
    const a = q.get('area');
    if (a && areas.some((x) => x.key === a)) setArea(a);
    const x = (q.get('x') ?? '').split(',').filter((v): v is Extra => EXTRAS.some(([k]) => k === v));
    if (x.length) setExtras(x);
    // A shared link that sets a price, area or extra opens the extra filters on phones.
    if (q.get('price') || q.get('area') || x.length) setMore(true);
    const s = q.get('pick');
    if (s && places.some((pl) => pl.slug === s)) {
      setPick(s);
      seen.current = [s];
    }
    setReady(true);
  }, [cravings, areas, places]);

  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams(window.location.search);
    const set = (k: string, v: string) => (v ? q.set(k, v) : q.delete(k));
    set('want', want);
    set('when', when === 'any' ? '' : when);
    set('price', price === 'any' ? '' : price);
    set('area', area === 'all' ? '' : area);
    set('x', extras.join(','));
    set('pick', pick);
    const s = q.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`);
  }, [ready, want, when, price, area, extras, pick]);

  /** Every filter except the one named, so each row can count what it would show. */
  const fitsExcept = (skip: 'want' | 'area' | 'none') => (p: FinderPlace) => {
    if (skip !== 'want' && want && !p.want.includes(want)) return false;
    if (when !== 'any' && !p.meals.includes(when)) return false;
    if (price !== 'any' && p.price !== price) return false;
    if (skip !== 'area' && area !== 'all' && p.area !== area && p.area !== '') return false;
    return extras.every((x) => (x === 'classic' ? p.canon : p.perks.includes(x)));
  };

  const matches = useMemo(() => places.filter(fitsExcept('none')), [places, want, when, price, area, extras]); // eslint-disable-line react-hooks/exhaustive-deps
  const forWant = useMemo(() => places.filter(fitsExcept('want')), [places, want, when, price, area, extras]); // eslint-disable-line react-hooks/exhaustive-deps
  const forArea = useMemo(() => places.filter(fitsExcept('area')), [places, want, when, price, area, extras]); // eslint-disable-line react-hooks/exhaustive-deps

  // A filter change can leave the pick out of the list. Then it goes.
  useEffect(() => {
    if (ready && pick && !matches.some((p) => p.slug === pick)) setPick('');
  }, [ready, matches, pick]);

  const picked = matches.find((p) => p.slug === pick);

  const roll = () => {
    if (!matches.length) return;
    let pool = matches.filter((p) => !seen.current.includes(p.slug));
    if (!pool.length) {
      // Every place has had a turn: start again, but not with the one on screen.
      seen.current = pick ? [pick] : [];
      pool = matches.filter((p) => p.slug !== pick);
      if (!pool.length) pool = matches;
    }
    const next = pool[Math.floor(Math.random() * pool.length)];
    seen.current = [...seen.current, next.slug];
    setPick(next.slug);
    setShared(false);
    requestAnimationFrame(() => card.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const choose = (slug: string) => {
    seen.current = [...seen.current, slug];
    setPick(slug);
    setShared(false);
  };

  const change = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setAll(false);
  };
  const toggle = (x: Extra) => {
    setExtras((e) => (e.includes(x) ? e.filter((v) => v !== x) : [...e, x]));
    setAll(false);
  };
  const reset = () => {
    setWant('');
    setWhen('any');
    setPrice('any');
    setArea('all');
    setExtras([]);
    setPick('');
    setAll(false);
    setMore(false);
    seen.current = [];
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && picked) {
        await navigator.share({ title: `${picked.name}, picked on elpaso.fyi`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      /* The person closed the share sheet. Nothing to do. */
    }
  };

  const extraCount = (price !== 'any' ? 1 : 0) + (area !== 'all' ? 1 : 0) + extras.length;
  const touched = want || when !== 'any' || price !== 'any' || area !== 'all' || extras.length > 0;
  const near = useNearMe();
  const milesTo = (p: FinderPlace) =>
    near.me && p.lat !== undefined && p.lng !== undefined ? milesApart(near.me, { lat: p.lat, lng: p.lng }) : undefined;
  const unsorted = matches.filter((p) => p.slug !== pick);
  const rest = near.me
    ? [...unsorted].sort((a, b) => (milesTo(a) ?? Infinity) - (milesTo(b) ?? Infinity))
    : unsorted;
  const shown = all ? rest : rest.slice(0, SHOW);
  const spots: EatSpot[] = useMemo(
    () => matches.flatMap((p) => (p.lat !== undefined && p.lng !== undefined ? [{ slug: p.slug, name: p.name, lat: p.lat, lng: p.lng }] : [])),
    [matches],
  );
  const areaName = (key: string) => areas.find((a) => a.key === key)?.name ?? 'All over town';

  return (
    <section id="picker" className="scroll-mt-24" aria-labelledby="picker-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">What should I eat?</p>
          <h2 id="picker-h" className="mt-1 text-2xl sm:text-3xl">
            Tell us what you feel like, and we will pick the place
          </h2>
        </div>
        {(touched || pick) && (
          <button type="button" onClick={reset} className="flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-teal">
            <RotateCcw className="h-4 w-4" /> Start over
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 sm:mt-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="min-w-0 overflow-hidden rounded-xl2 border border-sand-line bg-white p-4 sm:p-6">
          <Row label="What are you hungry for?">
            <Pill on={want === ''} onClick={() => change(setWant)('')}>
              Anything · {forWant.length}
            </Pill>
            {cravings.map((c) => {
              const n = forWant.filter((p) => p.want.includes(c.key)).length;
              return (
                <Pill key={c.key} on={want === c.key} onClick={() => change(setWant)(want === c.key ? '' : c.key)}>
                  {c.label} · {n}
                </Pill>
              );
            })}
          </Row>
          <Row label="When?">
            {WHEN.map(([k, label]) => (
              <Pill key={k} on={when === k} onClick={() => change(setWhen)(k)}>
                {label}
              </Pill>
            ))}
          </Row>
          <button
            type="button"
            onClick={() => setMore((m) => !m)}
            aria-expanded={more}
            aria-controls="picker-more"
            className="mt-4 flex w-full items-center gap-2 rounded-xl border border-sand-line px-3.5 py-2.5 text-left text-[0.8125rem] font-bold text-ink sm:hidden"
          >
            <SlidersHorizontal aria-hidden className="h-4 w-4 text-ink-soft" />
            <span className="flex-1">
              More filters
              <span className="ml-1 font-semibold text-ink-faint">price, area, extras</span>
            </span>
            {extraCount > 0 && (
              <span className="rounded-full bg-ink px-2 py-0.5 text-[0.7rem] font-bold text-white">{extraCount} on</span>
            )}
            <ChevronDown aria-hidden className={`h-4 w-4 text-ink-soft transition-transform ${more ? 'rotate-180' : ''}`} />
          </button>
          <div id="picker-more" className={`${more ? 'block' : 'hidden'} mt-4 sm:mt-5 sm:block`}>
            <Row label="How much?">
              {PRICES.map(([k, label]) => (
                <Pill key={k} on={price === k} onClick={() => change(setPrice)(k)}>
                  {label}
                </Pill>
              ))}
            </Row>
            <Row label="Where in town?">
              <Pill on={area === 'all'} onClick={() => change(setArea)('all')}>
                All of El Paso · {forArea.length}
              </Pill>
              {areas.map((a) => {
                const n = forArea.filter((p) => p.area === a.key || p.area === '').length;
                return (
                  <Pill key={a.key} on={area === a.key} onClick={() => change(setArea)(area === a.key ? 'all' : a.key)}>
                    {a.name} · {n}
                  </Pill>
                );
              })}
            </Row>
            <Row label="Nice to have">
              {EXTRAS.map(([k, label]) => (
                <Pill key={k} on={extras.includes(k)} onClick={() => toggle(k)}>
                  {label}
                </Pill>
              ))}
            </Row>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-sand-line pt-4 sm:mt-6 sm:pt-5">
            <button
              type="button"
              onClick={roll}
              disabled={!matches.length}
              className="btn-primary w-full justify-center px-6 py-3 text-base disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:py-3.5"
            >
              {picked ? <Shuffle className="h-5 w-5" /> : <Dices className="h-5 w-5" />}
              {picked ? 'Pick again' : 'Pick for me'}
            </button>
            <p className="w-full text-center text-[0.8125rem] text-ink-soft sm:w-auto sm:text-left sm:text-sm" aria-live="polite">
              {matches.length === 0
                ? 'Nothing fits all of that yet.'
                : `${matches.length} ${matches.length === 1 ? 'place fits' : 'places fit'}. We pick one at random.`}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <EatMap spots={spots} picked={pick} onPick={choose} />
          <p className="mt-2 text-xs text-ink-faint">
            Every dot is a place that fits. Tap one to make it your pick. A few places with no single street address are not on the map.
          </p>
        </div>
      </div>

      <div className="mt-8" aria-live="polite">
        {picked && (
          <div ref={card} className="scroll-mt-24 rounded-xl2 bg-ink p-6 text-white sm:p-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
              <Sparkles className="h-4 w-4" /> Your pick
            </p>
            <h3 className="mt-2 text-3xl font-extrabold leading-tight text-white sm:text-4xl">{picked.name}</h3>
            <p className="mt-1 text-sm font-semibold text-white/80">
              {picked.kind} · {picked.areaText} · {picked.price}
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/90">{picked.blurb}</p>
            {picked.order && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90">
                <span className="font-extrabold text-gold">Order this:</span> {picked.order}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={roll} className="btn-base rounded-xl bg-sun text-white hover:bg-sun-deep">
                <Shuffle className="h-4 w-4" /> Not feeling it? Pick again
              </button>
              <a href={picked.maps} target="_blank" rel="noopener noreferrer" className="btn-base rounded-xl bg-white text-ink hover:bg-sand">
                <MapIcon className="h-4 w-4" /> Directions <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link href={`/eat/${picked.slug}`} className="btn-base rounded-xl border border-white/30 text-white hover:bg-white/10">
                <UtensilsCrossed className="h-4 w-4" /> More about it
              </Link>
              <button type="button" onClick={share} className="flex items-center gap-1.5 text-sm font-bold text-white/80 hover:text-white">
                <Share2 className="h-4 w-4" /> {shared ? 'Link copied' : 'Share this pick'}
              </button>
            </div>
            <p className="mt-4 text-xs text-white/75">Hours change, so check that it is open before you go.</p>
          </div>
        )}

        {matches.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-sand-line bg-white p-5 text-sm text-ink-soft">
            Try taking off a filter, or choose another part of town.{' '}
            <button type="button" onClick={reset} className="font-bold text-teal underline underline-offset-4">
              Start over
            </button>
          </div>
        ) : (
          rest.length > 0 && (
            <>
              <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold">
                  {picked ? 'Or choose one yourself' : `${matches.length} ${matches.length === 1 ? 'place fits' : 'places fit'}`}
                  {area !== 'all' ? ` in ${areaName(area)}` : ''}
                </h3>
                <NearMeButton status={near.status} far={near.far} onAsk={near.ask} onOff={near.off} className="w-full" />
              </div>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {shown.map((p) => (
                  <li key={p.slug} className="flex flex-col rounded-2xl border border-sand-line bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold">
                      <span className="uppercase tracking-wide text-sun">{p.area ? areaName(p.area) : 'All over town'}</span>
                      <span className="text-ink-faint">· {p.kind}</span>
                      {milesTo(p) !== undefined && <span className="text-teal">· {awayLabel(milesTo(p) as number)}</span>}
                      <span className="ml-auto text-ink-faint">{p.price}</span>
                    </div>
                    <Link href={`/eat/${p.slug}`} className="mt-1 font-extrabold leading-snug text-ink hover:text-teal">
                      {p.name}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{p.blurb}</p>
                    <Marks place={p} />
                    <button type="button" onClick={() => choose(p.slug)} className="mt-3 self-start text-sm font-bold text-teal hover:text-teal-deep">
                      Make this my pick
                    </button>
                  </li>
                ))}
              </ul>
              {rest.length > SHOW && (
                <button type="button" onClick={() => setAll((x) => !x)} className="btn-secondary mt-4">
                  {all ? 'Show fewer' : `Show all ${rest.length}`}
                </button>
              )}
            </>
          )
        )}
      </div>
    </section>
  );
}
