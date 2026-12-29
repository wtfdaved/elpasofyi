/**
 * The site's small live endpoints, in plain web Request and Response so both
 * hosts serve the same answers: Vercel through app/api/.../route.ts and
 * Cloudflare through functions/api/.... Each route file keeps its own caching
 * setting for Vercel; Cloudflare caches with the Cache-Control headers here.
 */
import { getBorderWaits, isPortClosed } from './border';
import { getWeather } from './weather';
import { BEEHIIV_API, beehiivConfig } from './beehiiv';
import { subscribeToNewsletter } from './newsletter';
import { storeConfig, storePing } from './votestore';
import { elPasoToday } from '../content/sponsors';
import { rcRound } from '../content/readers-choice';

const unavailable = () => Response.json({ ok: false }, { status: 503, headers: { 'Cache-Control': 'public, s-maxage=60' } });

/** The header's weather spot (`full` false) or the whole report for /weather (`full` true). */
export async function weatherApi(full: boolean): Promise<Response> {
  const report = await getWeather();
  if (!report) return unavailable();
  const body = full
    ? { ok: true, report }
    : { ok: true, now: report.now, days: report.days.slice(0, 5), updated: report.updated, fetchedAt: report.fetchedAt };
  return Response.json(body, {
    headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=1800' },
  });
}

/** The homepage's shortest car wait (`full` false) or the whole CBP report for /border-wait-times. */
export async function borderApi(full: boolean): Promise<Response> {
  const report = await getBorderWaits();
  if (!report) return unavailable();
  let body: unknown = { ok: true, report };
  if (!full) {
    const lanes = report.crossings
      .filter((c) => !isPortClosed(c.portStatus))
      .flatMap((c) =>
        c.cars
          .filter((l) => l.kind === 'standard' && l.minutes !== null && /delay/i.test(l.status))
          .map((l) => ({ name: c.name, minutes: l.minutes as number })),
      )
      .sort((a, b) => a.minutes - b.minutes);
    if (lanes.length === 0) return unavailable();
    body = { ok: true, shortest: lanes[0], updated: report.updated, fetchedAt: report.fetchedAt };
  }
  return Response.json(body, {
    headers: { 'Cache-Control': 'public, max-age=120, s-maxage=300, stale-while-revalidate=600' },
  });
}

/** POST { email } from The Weekend Drop signup box. */
export async function newsletterPost(req: Request): Promise<Response> {
  let email: unknown;
  try {
    email = ((await req.json()) as { email?: unknown })?.email;
  } catch {
    email = undefined;
  }
  const result = await subscribeToNewsletter(email);
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}

/** Whether the beehiiv keys are set and accepted. Never returns the key or the id. */
export async function newsletterStatus(): Promise<Response> {
  const { apiKey, publicationId } = beehiivConfig();
  const keysSet = Boolean(apiKey && publicationId);
  let beehiivAccepts: boolean | null = null;
  if (keysSet) {
    try {
      const res = await fetch(`${BEEHIIV_API}/publications/${publicationId}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      beehiivAccepts = res.ok;
    } catch {
      beehiivAccepts = null;
    }
  }
  return Response.json(
    { keysSet, beehiivAccepts, checkedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=600' } },
  );
}

/** Whether Readers' Choice storage is set and answering. Never returns the address or the token. */
export async function voteStatus(): Promise<Response> {
  const { ready, prefix } = storeConfig();
  const storeAnswers = ready ? await storePing() : null;
  const round = rcRound(elPasoToday());
  return Response.json(
    {
      keysSet: ready,
      storeAnswers,
      round: { id: round.id, label: round.label, opens: round.opens, closes: round.closes },
      writesTo: `${prefix}:${round.key}`,
      checkedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
