import type { Ctx } from '../../cloudflare/edge';

/**
 * The shared code reads its settings from process.env, the way it does on
 * Vercel. Cloudflare hands settings to each request instead, so copy the text
 * ones across first. Secrets (the Upstash and beehiiv keys) and SITE_ENV from
 * wrangler.toml arrive this way.
 *
 * It sits in functions/api/ on purpose: a middleware at the top of functions/
 * would run on every page view and count each one toward the free plan's
 * daily function limit. Here it runs only for the /api addresses.
 */
export const onRequest = async (ctx: Ctx) => {
  const env = (globalThis as { process?: { env?: Record<string, string> } }).process?.env;
  if (env) {
    for (const [k, v] of Object.entries(ctx.env)) if (typeof v === 'string') env[k] = v;
  }
  return ctx.next();
};
