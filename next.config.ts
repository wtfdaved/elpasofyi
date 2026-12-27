import type { NextConfig } from 'next';
import redirects from './redirects.json';

/**
 * Two builds come from this one file:
 *   - Vercel (the default): a normal Next.js server build.
 *   - Cloudflare (STATIC_EXPORT=1, via `npm run build:static`): every page is
 *     written out as a ready-made file in out/, and the live parts run as
 *     Cloudflare Pages Functions from functions/. See CLOUDFLARE.md.
 *
 * Old URLs from the 2026 rebuild live in redirects.json, so both hosts use the
 * same list (scripts/build-static.mjs writes Cloudflare's _redirects from it).
 */
const STATIC = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(STATIC ? { output: 'export' as const } : {}),
  images: {
    formats: ['image/avif', 'image/webp'],
    ...(STATIC ? { unoptimized: true } : {}),
  },
  ...(STATIC ? {} : { redirects: async () => redirects }),
};

export default nextConfig;
