// Builds the Cloudflare version of elpaso.fyi into out/.
//
//   npm run build:static
//
// Every page becomes a ready-made file. The live parts (votes, weather, border
// waits, newsletter signup) are not in out/: Cloudflare serves them from
// functions/, so app/api is set aside while Next builds and put back after.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const api = join(root, 'app', 'api');
const parked = join(root, 'app', '_api-cloudflare-build');

if (existsSync(parked)) {
  console.error(`${parked} is left over from an earlier build. Move it back to app/api first.`);
  process.exit(1);
}

// Last-updated dates for the sitemap, from git history (skipped on a shallow
// clone, where the committed app/content/page-dates.ts is used as is).
const dates = spawnSync('node', ['scripts/page-dates.mjs'], { stdio: 'inherit' });
if (dates.status !== 0) process.exit(dates.status ?? 1);

renameSync(api, parked);
let status = 1;
try {
  const run = spawnSync('npx', ['next', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: '1' },
  });
  status = run.status ?? 1;
} finally {
  renameSync(parked, api);
}
if (status !== 0) process.exit(status);

// Cloudflare's redirect file, from the same list Vercel uses.
const redirects = JSON.parse(readFileSync(join(root, 'redirects.json'), 'utf8'));
const lines = redirects.map((r) => `${r.source} ${r.destination} ${r.permanent ? 301 : 302}`);
writeFileSync(join(root, 'out', '_redirects'), `${lines.join('\n')}\n`);

// Next's hashed files never change, so browsers can keep them for a year.
writeFileSync(
  join(root, 'out', '_headers'),
  `/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*.woff2
  Cache-Control: public, max-age=31536000, immutable

/events/calendar.ics
  Content-Type: text/calendar; charset=utf-8

/events/calendar/:slug
  Content-Type: text/calendar; charset=utf-8
  Content-Disposition: attachment; filename=":slug.ics"

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`,
);

// Only the /api addresses run as functions. Everything else (pages, pictures,
// feeds, redirects) is served straight from out/ and never counts toward the
// free plan's daily function limit. Without this file Cloudflare works the
// list out from functions/, and any function at the top of that folder would
// make every page view a function call.
writeFileSync(
  join(root, 'out', '_routes.json'),
  `${JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }, null, 2)}\n`,
);

console.log(`Static build ready in out/ with ${lines.length} redirects.`);
