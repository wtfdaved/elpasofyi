# elpaso.fyi

An independent, multi-page guide to El Paso, Texas — where to eat and drink, what to do,
what is going on around town, and how the neighborhoods fit together.

Built with Next.js 15 (App Router), React 19, TypeScript and Tailwind.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

Optional environment variables (newsletter signup is a no-op without them):

| Variable | Purpose |
| --- | --- |
| `BEEHIIV_API_KEY` | Beehiiv API key for The Weekend Drop signups |
| `BEEHIIV_PUBLICATION_ID` | Beehiiv publication the signups land in (starts with `pub_`) |

Set both in Vercel for Production on the project that serves elpaso.fyi, then redeploy.
`/api/newsletter/status` shows whether they are set and whether beehiiv accepts them,
without signing anyone up. If the API call fails, the form shows a link to the
beehiiv signup page instead (`SITE.newsletterSignupUrl`).

## Pages

| Route | What it is |
| --- | --- |
| `/` | Homepage — hero, the canon, things to do, latest dispatch, calendar, guides, neighborhoods, newsletter |
| `/eat`, `/eat/[slug]` | Restaurants, bars, breweries, bakeries and coffee, filterable by category |
| `/do`, `/do/[slug]` | Outdoors, history, museums, sports and day trips |
| `/events` | What's on day by day, then the recurring annual calendar grouped by month |
| `/events/calendar.ics` | The calendar people subscribe to: annual dates plus one-off dates |
| `/news`, `/news/[slug]` | The Dispatch, plus a directory of local newsrooms |
| `/guides`, `/guides/[slug]` | Step-by-step itineraries |
| `/neighborhoods`, `/neighborhoods/[slug]` | Neighborhood profiles |
| `/stay` | Where to stay, downtown-weighted |
| `/about` | Who we are and the editorial rules |
| `/privacy`, `/terms` | Legal |

Old URLs (`/food`, `/attractions`, `/shopping`, `/accommodations`, `/cameras`) redirect to their
replacements — see `next.config.ts`.

## Updating content

**All site content lives in `app/content/`.** No CMS, no database — edit a TypeScript file,
commit, deploy. Every file is typed, so a missing field is a build error rather than a broken page.

| File | Holds |
| --- | --- |
| `site.ts` | Site name, nav, social links, local newsroom directory, last-reviewed date |
| `places.ts` | Everything on `/eat`. Set `canon: true` to surface a place on the homepage |
| `things-to-do.ts` | Everything on `/do`. `canon: true` surfaces it on the homepage |
| `events.ts` | The annual calendar: traditions that come back every year. `marquee: true` surfaces it on the homepage |
| `dated-events.ts` | Concerts, games, classes and other one-off dates. Feeds Today, This Weekend, `/events`, the homepage, the subscribed calendar and weekend posts. See below |
| `news.ts` | The Dispatch. Newest first is handled by sorting, so just append |
| `changes.ts` | Openings, closings and moves — the tracker on `/news` and the homepage |
| `guides.ts` | Itineraries and their stops |
| `photos.ts`, `photos-posts.ts` | Free-license lead photos with credits. Every news post (`news/<slug>`) and guide (`guides/<slug>`) needs one, or `npm test` fails. Use Unsplash or Wikimedia Commons |
| `neighborhoods.ts` | Neighborhood profiles |
| `stays.ts` | Hotels on `/stay` |

### The three fields that keep the site honest

- **`zone`** on a place, a thing to do and a neighborhood is what ties them together. Set it and the
  listing shows up in the area filter and on that neighborhood's page automatically.
- **`next`** on an event is a date we have actually confirmed (`{ start, end?, detail? }`). The
  homepage and `/events` compute "happening next" from it and drop editions once they pass, so the
  calendar ages correctly without an edit. `window` stays vague on purpose; `next` is the promise.
- **`PLACES_VERIFIED` / `THINGS_VERIFIED` / `EVENTS_VERIFIED`** are printed on the pages. Update the
  date when you actually re-check the listings, not when you edit the file.

Pages that render dates relative to today (`/` and `/events`) set `export const revalidate = 3600`,
so a statically built site still shows an accurate countdown.

### Adding this week's events to the calendar

One entry in `app/content/dated-events.ts` puts an event everywhere the calendar shows:

```ts
{
  id: 'blue-october',            // lasting: never change it once it is live
  on: '2027-01-30',              // or ['2027-01-29', '2027-01-30'] for repeats at the same time
  name: 'Blue October',
  kind: 'Music',
  start: '20:00',                // only if the organizer posted it; add `end` the same way
  place: 'Plaza Theatre, 125 W. Mills Ave.',
  placeHref: '/do/plaza-theatre',
  price: '$35',
  details: 'One or two short sentences.',
  link: { url: 'https://...', label: 'El Paso Live' },
},
```

- **No time posted?** Leave `start` out. Calendars then show an all-day entry.
- **`time`** is only for wording `start` and `end` can't say, like "8 p.m., doors 7 p.m."
- **`pick: true`** lets one of the week's bigger events show on the homepage.
- **`weekly: true`** is for classes and drop-ins that repeat most weeks. They show on Today and
  This Weekend only, so they don't crowd `/events` or people's own calendars.
- **Different start time on one night?** Give that night its own entry and `id`.
- **Weekend posts** use the same entries: `events: postEvents('2027-01-08', '2027-01-10')`.
  Add the events here first, then write the post's intro. Don't type them twice.
- Update `DATED_EVENTS_CHECKED` when you check the list. Past events drop off by themselves; leave
  them in the file, because old weekend posts still show them.
- Month guides (like the January guide) are written as prose. When a time or price changes here,
  search `news.ts` for the event and fix the guide too. `npm test` checks the format, not the facts.

### When a place closes

Take it out of `places.ts` and add a row to `changes.ts` with the source that confirmed it. That
keeps the directory trustworthy and gives readers the history, which is the single most requested
thing locals ask for.

Dispatch bodies are an array of strings. `## ` starts a heading, `- ` starts a list item,
`**bold**` works inline, and anything else is a paragraph. Routing, sitemap entries and
structured data are generated from these files automatically — adding an entry is enough.

### Sitemap dates

Every address in the sitemap carries a last-updated day. Pages with a checked
date in their content (places, things to do, events, news) use it; a guide
uses the later of its checked date and its last text change. The rest come
from `app/content/page-dates.ts`, which
`node scripts/page-dates.mjs` writes from git history: the newest commit that
changed the page's own folder, the components only it uses and the content it
shows. Neighborhood and guide pages are dated by their own entry in the
content file; a neighborhood page is also as new as the newest place or thing
to do it lists. Live pages (Today, Weather, Border wait times, Sunset, the
ballots) are dated by their last code change, not by the data.
`npm run build:static` reruns it on every deploy (the workflow checks out full
history for it), and `npm test` fails if any address has no date. When you
add a page that has no content date, add its files to `PAGES` in
`scripts/page-dates.mjs` and read it with `pageDate()` in `app/sitemap.ts`.

## Editorial rules

These are load-bearing, not decoration. They are why the site can be trusted:

1. **No invented ratings or reviews.** A place is on the list or it is not.
2. **No printed hours or prices.** They change; a wrong hour wastes someone's drive.
3. **When unsure, leave it out.** Blank beats wrong — that includes addresses.
4. **Events by window, not by date**, with a link to the organizer for this year's dates.
5. **We are a guide, not a wire service.** Breaking news links out to local newsrooms.
6. **Corrections get published** and labeled as corrections.

The same rules are stated publicly on `/about`, so changing them here means changing them there.
