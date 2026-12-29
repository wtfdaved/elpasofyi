/**
 * The parts of the Readers' Choice ballot that decide what it shows after a
 * load, kept apart from the page so they can be tested without a browser.
 * See app/components/VoteBallot.tsx.
 */

/**
 * Loads are numbered as they start. Only the newest one may change the ballot,
 * so a slow load that started earlier (say, before midnight) can never
 * overwrite one that started later.
 */
export function isNewestLoad(loadNumber: number, newestStarted: number): boolean {
  return loadNumber === newestStarted;
}

export interface ShownRound {
  /** "2027-02", or '' before the first load answers. */
  id: string;
  /** "February edition" */
  label: string;
}

/**
 * What a load means for the month the ballot shows. When the month changed
 * since the last load, any pick still on screen belongs to the old month, so
 * the ballot clears it and says so. Nothing is sent: the reader picks again.
 */
export function roundAfterLoad(
  shown: ShownRound,
  data: { round?: unknown; roundLabel?: unknown },
): { round: ShownRound; changed: boolean; notice: string } {
  const id = typeof data.round === 'string' ? data.round : '';
  const label = typeof data.roundLabel === 'string' ? data.roundLabel : '';
  const changed = shown.id !== '' && id !== shown.id;
  const notice = !changed
    ? ''
    : shown.label && label
      ? `The ${shown.label} has closed. This is now the ${label} ballot, so any pick you had was cleared: pick again.`
      : 'This ballot changed while the page was open, so any pick you had was cleared: pick again.';
  return { round: { id, label }, changed, notice };
}

/**
 * The places to show. The vote service sends this month's saved ballot with
 * each place's details, so a place added after the page was built still shows,
 * one not on this month's ballot doesn't, and each place shows the name and
 * details saved for this month, not the ones the page was built with. An empty
 * list means the category is not on this month's ballot: no places. Older
 * answers sent slugs only: then the page's own places are filtered to those.
 * With no list, the page's places.
 */
export function placesOnBallot<T extends { slug: string }>(places: T[], nominees: unknown): (T | { slug: string; name: string; kind: string; area: string })[] {
  if (!Array.isArray(nominees)) return places;
  if (nominees.some((n) => typeof n === 'string')) {
    const on = new Set(nominees.filter((s): s is string => typeof s === 'string'));
    return places.filter((p) => on.has(p.slug));
  }
  const fromPage = new Map(places.map((p) => [p.slug, p]));
  const out: (T | { slug: string; name: string; kind: string; area: string })[] = [];
  for (const n of nominees) {
    if (!n || typeof n !== 'object') continue;
    const o = n as Record<string, unknown>;
    if (typeof o.slug !== 'string' || typeof o.name !== 'string') continue;
    const page = fromPage.get(o.slug) as (T & { kind?: unknown; area?: unknown }) | undefined;
    const kind = typeof o.kind === 'string' ? o.kind : typeof page?.kind === 'string' ? page.kind : '';
    const area = typeof o.area === 'string' ? o.area : typeof page?.area === 'string' ? page.area : '';
    out.push({ ...(page ?? {}), slug: o.slug, name: o.name, kind, area } as T & { slug: string; name: string; kind: string; area: string });
  }
  return out;
}
