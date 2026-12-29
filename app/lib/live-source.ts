/**
 * One live report (weather, border waits) shared by every part of a page that
 * shows it, kept apart from React so it can be tested without a browser.
 * See app/lib/use-live.ts for the hooks the pages use.
 *
 * - One request per address at a time, however many cards show it.
 * - A newer report always wins: an answer whose `fetchedAt` is older than the
 *   one on screen is ignored, so a slow or cached answer never puts old
 *   numbers back.
 * - A report is hidden the moment it is older than its age limit (or more
 *   than five minutes in the future), and the page says it is checking again.
 * - It asks again when the report on screen is older than `refreshMs`, when
 *   none loaded, or when one aged out. A page that stays open checks about
 *   once a minute, but only calls the server once the report is due for a
 *   refresh, so an open tab adds a call every few minutes at most. A refresh
 *   that fails, or brings back nothing newer, waits the same gap before the
 *   next try; only a reader coming back to the tab may try sooner.
 * - A request that hangs is dropped after `timeoutMs`, so the page recovers.
 */
import { tooOld } from './freshness';

export type LiveStatus = 'ready' | 'checking' | 'failed';
export type LiveSnap<T> = { report: T | null; status: LiveStatus };

type Opts<T> = {
  maxAgeMs: number;
  /** Ask again once the report on screen is this old. */
  refreshMs: number;
  /** The report in an answer, or null when the answer has none. */
  pick: (json: unknown) => T | null;
  fetcher?: (url: string) => Promise<unknown>;
  now?: () => number;
  /** A call with no answer by then counts as failed. */
  timeoutMs?: number;
};

/** How long a live call may take before it counts as failed. */
export const TIMEOUT_MS = 15_000;

/** A tab coming back may ask again this soon after the last try, never sooner. */
export const RETURN_RETRY_MS = 15_000;
/** How often an open, visible page checks its reports. */
export const CHECK_EVERY_MS = 60_000;

const timeOf = (r: { fetchedAt?: string } | null) => (r?.fetchedAt ? new Date(r.fetchedAt).getTime() : NaN);

/** True when `next` may replace `cur`: it is fresh, and not older than what is shown. */
export function isNewer(cur: { fetchedAt?: string } | null, next: { fetchedAt?: string } | null, maxAgeMs: number, now: number): boolean {
  if (!next || tooOld(next.fetchedAt, maxAgeMs, now)) return false;
  if (!cur || tooOld(cur.fetchedAt, maxAgeMs, now)) return true;
  return timeOf(next) >= timeOf(cur);
}

const defaultFetch = (url: string) => {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const stop = ctl ? setTimeout(() => ctl.abort(), TIMEOUT_MS) : undefined;
  return fetch(url, { cache: 'no-store', signal: ctl?.signal })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .finally(() => clearTimeout(stop));
};

export class LiveSource<T extends { fetchedAt?: string }> {
  private report: T | null = null;
  private status: LiveStatus = 'checking';
  private inflight: Promise<void> | null = null;
  private lastTry = -Infinity;
  private snap: LiveSnap<T> = { report: null, status: 'checking' };
  private listeners = new Set<() => void>();
  readonly opts: Required<Opts<T>>;
  readonly url: string;

  constructor(url: string, opts: Opts<T>) {
    this.url = url;
    this.opts = { fetcher: defaultFetch, now: () => Date.now(), timeoutMs: TIMEOUT_MS, ...opts };
  }

  /** What to show now. Hides a report that has aged out since the last look. */
  get(): LiveSnap<T> {
    const now = this.opts.now();
    if (this.report && tooOld(this.report.fetchedAt, this.opts.maxAgeMs, now)) {
      this.report = null;
      this.status = this.inflight ? 'checking' : 'failed';
    }
    if (this.snap.report !== this.report || this.snap.status !== this.status) this.snap = { report: this.report, status: this.status };
    return this.snap;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.get();
    for (const fn of this.listeners) fn();
  }

  /** A report from somewhere else (the copy built into the page). Kept only if fresh and newer. */
  offer(candidate: T | null) {
    if (isNewer(this.report, candidate, this.opts.maxAgeMs, this.opts.now())) {
      this.report = candidate;
      this.status = 'ready';
      this.emit();
    }
  }

  /** Whether the report on screen is missing or due for a refresh. */
  due(): boolean {
    this.get();
    if (!this.report) return true;
    return this.opts.now() - timeOf(this.report) >= this.opts.refreshMs;
  }

  /**
   * The regular check. `returning` is the reader coming back to the tab, which
   * may ask again sooner. Calls the server only when the report is due and no
   * call is already out.
   */
  check(returning = false): Promise<void> | null {
    const before = this.snap;
    const due = this.due();
    if (this.snap !== before) this.emit();
    if (!due || this.inflight) return this.inflight;
    // The normal gap since the last try, whether that try failed, brought back
    // older data or none; a reader coming back to the tab may try sooner.
    const wait = returning ? RETURN_RETRY_MS : this.opts.refreshMs;
    if (this.opts.now() - this.lastTry < wait) return null;
    return this.load();
  }

  /** Asks the server now (one call at a time). */
  load(): Promise<void> {
    if (this.inflight) return this.inflight;
    this.lastTry = this.opts.now();
    if (!this.report) {
      this.status = 'checking';
      this.emit();
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hung = new Promise<null>((res) => {
      timer = setTimeout(() => res(null), this.opts.timeoutMs);
    });
    this.inflight = Promise.race([this.opts.fetcher(this.url), hung])
      .finally(() => clearTimeout(timer))
      .then((j) => this.opts.pick(j))
      .catch(() => null)
      .then((candidate) => {
        this.inflight = null;
        if (isNewer(this.report, candidate, this.opts.maxAgeMs, this.opts.now())) this.report = candidate;
        this.status = this.report && !tooOld(this.report.fetchedAt, this.opts.maxAgeMs, this.opts.now()) ? 'ready' : 'failed';
        if (this.status === 'failed') this.report = null;
        this.emit();
      });
    return this.inflight;
  }

  listening(): boolean {
    return this.listeners.size > 0;
  }
}
