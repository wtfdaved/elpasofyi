# elpaso.fyi on Cloudflare

The site can run on Cloudflare's free plan, the way webdesks.app does. Vercel
keeps serving elpaso.fyi until the domain is switched, and the same code still
builds on Vercel.

## How it works

- `npm run build:static` writes every page into `out/` as a ready-made file
  (`STATIC_EXPORT=1` in `next.config.ts`). Cloudflare serves those for free with
  no request limit.
- The live parts run as Cloudflare Pages Functions from `functions/`. They call
  the same code Vercel uses, in `app/lib/live-api.ts` and `app/lib/vote-api.ts`:

  | Address | What it does |
  | --- | --- |
  | `/api/vote`, `/api/vote/status` | Readers' Choice votes and standings, on the same free Upstash database |
  | `/api/weather`, `/api/weather/full` | NWS forecast, cached 10 minutes |
  | `/api/border`, `/api/border/full` | CBP wait times, cached 5 minutes |
  | `/api/newsletter`, `/api/newsletter/status` | The Weekend Drop signup on beehiiv |

- `/weather` and `/border-wait-times` load fresh numbers in the browser from the
  `full` addresses. A copy baked into the page that is older than 2 hours
  (weather) or 30 minutes (border waits) is never shown: the page says it is
  getting the latest numbers, and if they don't load it says so and links the
  NWS or CBP page instead (`app/lib/freshness.ts`, `app/lib/use-live.ts`).
- Badges, the RSS feed and the event calendar files are made at build time.
- Redirects come from `redirects.json` (both hosts). The build writes
  `out/_redirects` and `out/_headers` from it.
- `.github/workflows/cloudflare.yml` builds and uploads on every push to `main`
  and `cloudflare-move`, and once a day just after midnight El Paso time so
  dated pages stay right.

## Free plan limits that matter

- 100,000 function calls a day (only the `/api` addresses count; pages and
  pictures are free). The build writes `out/_routes.json` so only `/api/*`
  runs as a function, and the one middleware lives in `functions/api/`, not
  at the top of `functions/`, so it never runs on a page view. The header's
  weather spot asks `/api/weather` once per visitor every 5 minutes (the
  browser keeps the answer that long). Past that, the functions answer with an error until
  midnight UTC. The free plan has no card on file, so there is nothing to bill.
- 10 ms of computing per function call. The functions only pass data along, so
  they stay well under it.
- 20,000 files and 25 MiB per file. The build is about 1,400 files.

Nothing here needs a card. R2 storage is not used.

## Connecting it (one time)

1. Cloudflare dashboard (the account webdesks uses) → My Profile → API Tokens →
   Create Token → Custom token, with one permission: Account → Cloudflare
   Pages → Edit. Copy the token.
2. Copy the Account ID from the dashboard's account home page.
3. GitHub → wtfdaved/elpasofyi → Settings → Secrets and variables → Actions →
   add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Run the "Cloudflare Pages" workflow on `cloudflare-move` (Actions tab → Run
   workflow). It makes the `elpasofyi` Pages project and a test address.
5. Pages project → Settings → Variables and Secrets: add the same values Vercel
   has, as secrets: `KV_REST_API_URL`, `KV_REST_API_TOKEN` (or the
   `UPSTASH_REDIS_REST_*` pair), `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID`.
   Add them for both Production and Preview.

`SITE_ENV` comes from `wrangler.toml`: `production` on the live site (real
vote tally), `preview` on test addresses (test tally, voting open early).

## Switching the domain

Only after the test address checks out. elpaso.fyi is registered through
Cloudflare, so its DNS is already there and no nameservers move. In the Pages
project → Custom domains, add elpaso.fyi and www.elpaso.fyi; Cloudflare swaps
the DNS records from Vercel to Pages. To go back, point those records at
Vercel again.

Settings added on the Pages project change only new deployments, so after
adding or changing a secret, run the workflow again (Actions → Cloudflare
Pages → Run workflow, or re-run the latest run).
