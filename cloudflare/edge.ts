/**
 * Helpers for the Cloudflare Pages Functions in functions/. Kept outside that
 * folder so Cloudflare does not treat this file as a page of its own.
 */

/** What Cloudflare hands each function. Only the parts we use. */
export type Ctx = {
  request: Request;
  env: Record<string, unknown>;
  waitUntil: (p: Promise<unknown>) => void;
  next: () => Promise<Response>;
};

/**
 * Serves a GET from Cloudflare's cache for `seconds`, so a busy day still means
 * only a few calls to the NWS or CBP. Answers that are not 200 are not kept.
 */
export async function cached(ctx: Ctx, seconds: number, make: () => Promise<Response>): Promise<Response> {
  const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
  if (!cache) return make();
  const key = new Request(new URL(ctx.request.url).toString(), { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await make();
  if (res.status === 200) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set('Cache-Control', `public, max-age=${Math.min(seconds, 300)}, s-maxage=${seconds}`);
    ctx.waitUntil(cache.put(key, copy));
  }
  return res;
}
