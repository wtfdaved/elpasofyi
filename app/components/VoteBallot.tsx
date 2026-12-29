'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Share2, Trophy } from 'lucide-react';
import { SITE } from '../content/site';
import ShareBar from './ShareBar';
import { isNewestLoad, placesOnBallot, roundAfterLoad, type ShownRound } from '../lib/ballot-state';

export type BallotPlace = { slug: string; name: string; kind: string; area: string };
type Row = { slug: string; name: string; votes: number; share: number };
type Board = { total: number; show: boolean; min: number; rows: Row[] } | null;

const DEVICE_KEY = 'epfyi-rc-device';

/** A random id kept in this browser so it gets one vote per category per day. It names nobody. */
export function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id || !/^[a-z0-9-]{8,64}$/.test(id)) {
      id = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).toLowerCase();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}

export default function VoteBallot({
  category,
  title,
  places,
  phase,
  opensLabel,
  next,
}: {
  category: string;
  title: string;
  places: BallotPlace[];
  phase: 'before' | 'open' | 'closed';
  opensLabel: string;
  next?: { slug: string; title: string };
}) {
  const name = useId();
  const [ready, setReady] = useState<boolean | null>(null);
  const [voted, setVoted] = useState<string | undefined>();
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [board, setBoard] = useState<Board>(null);
  // The vote service's own phase wins over the one baked into the page at build time.
  const [livePhase, setLivePhase] = useState<'before' | 'open' | 'closed' | null>(null);
  // The month this ballot is voting in, from the vote service. Sent with every vote.
  const [round, setRound] = useState('');
  const [roundLabel, setRoundLabel] = useState('');
  const [nominees, setNominees] = useState<unknown>(null);
  // Which saved list this ballot loaded (after January); sent with the vote.
  const [ballotId, setBallotId] = useState('');
  // This month's saved ballot is missing for now, or this category isn't on it.
  const [ballotMissing, setBallotMissing] = useState(false);
  const [offBallot, setOffBallot] = useState(false);
  const shownRound = useRef<ShownRound>({ id: '', label: '' });
  const loads = useRef(0);

  const load = async () => {
    const mine = ++loads.current;
    try {
      const res = await fetch(`/api/vote?category=${category}&device=${deviceId()}`, { cache: 'no-store' });
      const data = await res.json();
      // A slower load that started before a newer one never overwrites it.
      if (!isNewestLoad(mine, loads.current)) return;
      const next = roundAfterLoad(shownRound.current, data);
      shownRound.current = next.round;
      if (next.changed) {
        // A new month: the pick on screen was for the old one. Clear it and say so.
        setPick('');
        setError(next.notice);
      }
      setReady(Boolean(data.ready));
      setLivePhase(data.phase === 'open' || data.phase === 'before' || data.phase === 'closed' ? data.phase : 'closed');
      setVoted(data.voted?.[category]);
      setBoard(data.standings ?? null);
      setRound(next.round.id);
      setRoundLabel(next.round.label);
      setNominees(data.ballotMissing ? [] : (data.nominees ?? null));
      setBallotMissing(data.ballotMissing === true);
      setBallotId(typeof data.ballotId === 'string' ? data.ballotId : '');
      setOffBallot(data.onBallot === false);
    } catch {
      if (isNewestLoad(mine, loads.current)) setReady(false);
    }
  };

  useEffect(() => {
    load();
    // Check again when the reader comes back to the tab, so a ballot that opened or closed meanwhile shows it.
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const onBallot = placesOnBallot(places, nominees);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pick || !onBallot.some((p) => p.slug === pick)) return setError('Pick a place first.');
    setBusy(true);
    setError('');
    const honeypot = (e.currentTarget.elements.namedItem('website') as unknown as HTMLInputElement | null)?.value ?? '';
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, place: pick, device: deviceId(), round, ballotId, website: honeypot }),
      });
      const data = await res.json();
      if (data.roundChanged) {
        // A new month started while this page was open. Show this month's ballot
        // with nothing picked, and let the reader choose again. Nothing is resent.
        setPick('');
        await load();
        setError(data.error || 'A new month started. Pick again.');
      } else if (data.ok || data.already) {
        await load();
        if (!data.ok) setError(data.error);
      } else {
        setError(data.error || 'Something went wrong. Try again.');
      }
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const votedName = (onBallot.find((p) => p.slug === voted) ?? places.find((p) => p.slug === voted))?.name;
  // Voting needs the live service to say open; a missing or unknown phase stays closed.
  const shown = livePhase ?? phase;
  const canVote = livePhase === 'open' && ready === true && !voted && Boolean(round) && !offBallot;

  return (
    <div className="space-y-10">
      {voted && votedName ? (
        <section aria-live="polite" className="rounded-xl2 border border-teal/30 bg-teal-soft p-6 sm:p-8">
          <p className="flex items-center gap-2 font-bold text-teal">
            <Check className="h-5 w-5" aria-hidden /> Your vote is in for {votedName}.
          </p>
          <p className="mt-2 text-ink-soft">
            You can vote in this category again tomorrow. Ask your friends to back {votedName} too.
          </p>
          <ShareBar
            className="mt-4"
            label="Tell people"
            path={`/vote/${category}`}
            title={`${title} in El Paso: Readers' Choice`}
            text={`I voted for ${votedName} for ${title.replace(/^Best/, 'best')} in El Paso. Who gets yours?`}
          />
          {next && (
            <Link href={`/vote/${next.slug}`} className="btn-primary mt-6 inline-flex items-center gap-2 px-5 py-3">
              Next: {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </section>
      ) : (
        <form onSubmit={submit} className="card p-6 sm:p-8">
          <fieldset disabled={!canVote || busy}>
            <legend className="font-heading text-xl">Pick one</legend>
            {roundLabel && shown === 'open' && <p className="mt-1 text-sm text-ink-soft">Voting in the {roundLabel}.</p>}
            {shown === 'before' && <p className="mt-2 text-sm text-ink-soft">Voting opens {opensLabel}. Have a look at the ballot until then.</p>}
            {shown === 'closed' && <p className="mt-2 text-sm text-ink-soft">Voting has closed. The results are below.</p>}
            {ballotMissing ? (
              <p className="mt-2 text-sm text-ink-soft">This month&rsquo;s ballot is not ready yet. Try again later.</p>
            ) : offBallot ? (
              <p className="mt-2 text-sm text-ink-soft">
                This category is not on the {roundLabel || 'this month\u2019s'} ballot.{' '}
                <Link href="/vote" className="font-bold text-sun hover:text-sun-deep">
                  See this month&rsquo;s categories
                </Link>
                .
              </p>
            ) : (
              shown === 'open' &&
              ready === false && <p className="mt-2 text-sm text-ink-soft">The ballot box is not open yet. Check back soon.</p>
            )}
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {onBallot.map((p) => (
                <li key={p.slug}>
                  <label
                    className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
                      pick === p.slug ? 'border-sun bg-sun/5' : 'border-sand-line hover:border-ink/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name={name}
                      value={p.slug}
                      checked={pick === p.slug}
                      onChange={() => setPick(p.slug)}
                      className="mt-1 h-4 w-4 accent-[#B5462A]"
                    />
                    <span>
                      <span className="block font-bold text-ink">{p.name}</span>
                      <span className="block text-xs text-ink-faint">
                        {p.kind} · {p.area}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            {/* Left empty by people. Bots that fill every field get turned away. */}
            <div aria-hidden className="absolute left-[-9999px]">
              <label>
                Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn-primary px-6 py-3 disabled:opacity-50">
                {busy ? 'Sending…' : 'Cast my vote'}
              </button>
              <p className="text-xs text-ink-faint">One vote per category each day. No sign-up needed.</p>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm font-bold text-sun-deep">
                {error}
              </p>
            )}
          </fieldset>
        </form>
      )}

      <section aria-labelledby={`${name}-standings`}>
        <h2 id={`${name}-standings`} className="flex items-center gap-2 text-2xl">
          <Trophy className="h-5 w-5 text-gold" aria-hidden /> {shown === 'closed' ? 'Final results' : 'Standings so far'}
        </h2>
        {!board || !board.show ? (
          <p className="mt-3 text-ink-soft">
            {shown === 'before'
              ? 'Standings show up once voting opens and enough people have voted.'
              : `Standings show up here once ${board?.min ?? 25} people have voted in this category, so a few early votes do not look like a result.`}
          </p>
        ) : (
          <ol className="mt-5 space-y-3">
            {board.rows.map((r, i) => (
              <li key={r.slug} className="card p-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-bold">
                    <span className="mr-2 text-ink-faint">{i + 1}.</span>
                    <Link href={`/eat/${r.slug}`} className="hover:text-sun-deep">
                      {r.name}
                    </Link>
                  </span>
                  <span className="text-sm font-bold text-ink-soft">{r.share}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-line" aria-hidden>
                  <div className="h-full rounded-full bg-sun" style={{ width: `${Math.max(r.share, 2)}%` }} />
                </div>
                <BackButton
                  url={`/vote/${category}`}
                  text={`${r.name} is in the running for ${title.replace(/^Best/, 'best')} in El Paso. Vote here:`}
                  name={r.name}
                />
              </li>
            ))}
          </ol>
        )}
        {board?.show && <p className="mt-3 text-xs text-ink-faint">{board.total.toLocaleString()} votes so far in this category.</p>}
      </section>
    </div>
  );
}

/** One small button per result: the phone's share sheet, or a copied link where there is none. */
function BackButton({ url, text, name }: { url: string; text: string; name: string }) {
  const [done, setDone] = useState(false);
  const full = `${SITE.url}${url}`;
  const go = async () => {
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ text, url: full });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${full}`);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      /* closed the sheet */
    }
  };
  return (
    <button
      type="button"
      onClick={go}
      aria-label={`Share a link to vote for ${name}`}
      className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 text-xs font-bold text-ink-soft hover:border-ink hover:text-ink"
    >
      {done ? <Check className="h-3.5 w-3.5 text-teal" aria-hidden /> : <Share2 className="h-3.5 w-3.5" aria-hidden />}
      {done ? 'Link copied' : `Share ${name}`}
    </button>
  );
}
