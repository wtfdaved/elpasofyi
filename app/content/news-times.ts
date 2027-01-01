/**
 * When each news post actually went live, in El Paso time with its offset.
 *
 * The feed (/feed.xml) uses these for pubDate. A post with no entry here gets
 * noon El Paso time on its date, but never a time later than the build, so a
 * post published this morning never shows up dated in the future.
 *
 * The times below are when the post first landed on the site's main branch.
 * Only posts whose landing time falls on their own date are listed. When you
 * publish a post, add it here with the time it goes live.
 */
export const NEWS_PUBLISHED_AT: Record<string, string> = {
  'best-winter-hikes-near-el-paso': '2027-01-01T14:10:00-07:00',
  'mlk-day-2027-el-paso': '2026-12-30T16:45:00-07:00',
  'three-kings-day-rosca-de-reyes-el-paso-2027': '2026-12-30T00:30:00-07:00',
  'proof-and-press-downtown-gardner-hotel': '2026-12-29T23:15:00-07:00',
  'whats-open-new-years-day-el-paso-2027': '2026-12-29T13:49:00-07:00',
  'new-restaurants-el-paso-december-2026': '2026-12-28T23:40:00-07:00',
  'free-things-to-do-in-el-paso-january-2027': '2026-12-26T14:01:26-07:00',
  'where-to-watch-sun-bowl-2026-el-paso': '2026-12-24T13:58:29-07:00',
  'where-to-buy-tamales-el-paso-holidays': '2026-12-23T14:06:17-07:00',
  'el-paso-events-dec-26-jan-3-2026': '2026-12-22T19:29:21-07:00',
  'free-things-to-do-in-el-paso-this-winter': '2026-12-22T14:10:11-07:00',
  'things-to-do-el-paso-january-2027': '2026-12-21T20:44:05-07:00',
  'el-paso-events-dec-22-jan-2-2026': '2026-12-21T19:35:49-07:00',
  'sun-bowl-2026-game-day-guide': '2026-12-21T14:10:42-07:00',
  'el-paso-events-dec-23-26-2026': '2026-12-21T14:10:42-07:00',
  'el-paso-events-dec-21-jan-1-2026': '2026-12-21T07:05:26-07:00',
  'el-paso-county-holiday-closures-2026': '2026-12-20T12:20:01-07:00',
  'el-paso-holiday-week-events-2026': '2026-12-20T09:33:00-07:00',
  'kress-market-opens-downtown': '2026-12-19T14:06:48-07:00',
  'whats-open-christmas-day-el-paso-2026': '2026-12-19T13:59:22-07:00',
  'new-years-eve-el-paso-2026': '2026-12-18T15:04:02-07:00',
  'sun-bowl-week-smu-ucla-khalid': '2026-12-18T13:02:26-07:00',
  'september-in-el-paso': '2026-09-20T15:11:05-06:00',
};
