import type { Ctx } from '../../cloudflare/edge';

/**
 * TEMPORARY, test branch only: says whether each setting the site needs
 * reached the functions, as true or false. Never shows a value. Remove before
 * the domain switch.
 */
const NAMES = ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'BEEHIIV_API_KEY', 'BEEHIIV_PUBLICATION_ID', 'SITE_ENV'];

export const onRequestGet = (ctx: Ctx) => {
  const penv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const fromCloudflare: Record<string, boolean> = {};
  const inProcessEnv: Record<string, boolean> = {};
  for (const n of NAMES) {
    fromCloudflare[n] = typeof ctx.env[n] === 'string' && (ctx.env[n] as string).length > 0;
    inProcessEnv[n] = Boolean(penv?.[n]);
  }
  return Response.json(
    { processEnvExists: Boolean(penv), fromCloudflare, inProcessEnv, siteEnv: penv?.SITE_ENV ?? null },
    { headers: { 'Cache-Control': 'no-store' } },
  );
};
