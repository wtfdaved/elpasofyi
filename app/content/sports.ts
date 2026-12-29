/**
 * El Paso sports at /sports: who plays here, when their seasons run, where,
 * and the next home dates the teams themselves have posted.
 *
 * Read on each team's or league's own pages on December 28, 2026. Dates only,
 * never game times (they move for TV). A date goes in only when the team's
 * own schedule page lists it.
 */

import { SUN_BOWL_2026_ALERT, type GameDayAlert } from './venues';

export const SPORTS_CHECKED = '2026-12-28';

export interface Team {
  id: string;
  name: string;
  sport: string;
  level: string;
  /** Venue slug on /venues, when we have a guide for it. */
  venue?: string;
  venueName: string;
  season: string;
  /** One or two plain facts worth knowing before you go. */
  notes: string[];
  scheduleUrl: string;
  /** Separate schedule links, when one card covers two teams. */
  schedules?: { label: string; url: string }[];
  /** Label for the link to our venue guide, when the default would mislead. */
  venueLinkLabel?: string;
  ticketsUrl?: string;
  /** Who sells tickets, in the team's words. */
  ticketsLine: string;
  sources: { label: string; url: string }[];
  /** A notice for one game whose rules differ from the venue's usual ones. */
  alert?: GameDayAlert;
}

export interface HomeDate {
  team: string;
  /** YYYY-MM-DD. */
  date: string;
  /** Last day, for a two-game weekend. */
  end?: string;
  opponent: string;
  note?: string;
}

export const TEAMS: Team[] = [
  {
    id: 'chihuahuas',
    name: 'El Paso Chihuahuas',
    sport: 'Baseball',
    level: 'Triple-A minor league baseball, a San Diego Padres affiliate',
    venue: 'southwest-university-park',
    venueName: 'Southwest University Park, downtown',
    season: 'March to September. The 2027 home opener is Tuesday, April 6, and the last home series is September 14 to 19.',
    notes: ['75 home games in 2027, in 13 homestands.', 'The ballpark is cashless and has no re-entry.'],
    scheduleUrl: 'https://www.milb.com/el-paso/schedule/fullseason',
    ticketsUrl: 'https://www.milb.com/el-paso/tickets',
    ticketsLine: 'The ballpark box office and the Chihuahuas\u2019 own site.',
    sources: [
      { label: 'El Paso Chihuahuas \u2014 2027 schedule announcement', url: 'https://www.milb.com/el-paso/news/2027-schedule-announcement' },
      { label: 'El Paso Chihuahuas \u2014 Schedule', url: 'https://www.milb.com/el-paso/schedule/fullseason' },
    ],
  },
  {
    id: 'locomotive',
    name: 'El Paso Locomotive FC',
    sport: 'Soccer',
    level: 'USL Championship, pro soccer',
    venue: 'southwest-university-park',
    venueName: 'Southwest University Park, downtown',
    season: 'Usually March to October, with playoffs into November. The 2027 schedule is not posted yet.',
    notes: ['Shares the downtown ballpark with the Chihuahuas, so the same bag and cashless rules apply.'],
    scheduleUrl: 'https://www.eplocomotivefc.com/schedule/',
    ticketsUrl: 'https://www.eplocomotivefc.com/tickets/',
    ticketsLine: 'The club\u2019s own ticket page.',
    sources: [
      { label: 'El Paso Locomotive FC \u2014 Schedule', url: 'https://www.eplocomotivefc.com/schedule/' },
      { label: 'USL Championship \u2014 El Paso Locomotive FC', url: 'https://www.uslchampionship.com/el-paso-locomotive-fc' },
    ],
  },
  {
    id: 'utep-basketball',
    name: 'UTEP Miners basketball',
    sport: 'College basketball',
    level: 'NCAA Division I, Mountain West Conference (men and women)',
    venue: 'don-haskins-center',
    venueName: 'GECU Arena at the Don Haskins Center',
    season: 'November to March. Both Mountain West tournaments are in Las Vegas in March.',
    notes: ['UTEP joined the Mountain West for 2026-27, so these are new conference rivals.', 'Kids 2 and up need their own ticket.'],
    scheduleUrl: 'https://utepminers.com/sports/mens-basketball/schedule',
    schedules: [
      { label: 'Men\u2019s schedule', url: 'https://utepminers.com/sports/mens-basketball/schedule' },
      { label: 'Women\u2019s schedule', url: 'https://utepminers.com/sports/womens-basketball/schedule' },
    ],
    ticketsUrl: 'https://utepminers.com/tickets',
    ticketsLine: 'UTEP Athletics, online or at the Eisenberg Family Ticket Office on Glory Road.',
    sources: [
      { label: 'UTEP Athletics \u2014 Men\u2019s basketball schedule', url: 'https://utepminers.com/sports/mens-basketball/schedule' },
      { label: 'UTEP Athletics \u2014 Women\u2019s basketball schedule', url: 'https://utepminers.com/sports/womens-basketball/schedule' },
    ],
  },
  {
    id: 'utep-football',
    name: 'UTEP Miners football',
    sport: 'College football',
    level: 'NCAA Division I FBS, Mountain West Conference',
    venue: 'sun-bowl-stadium',
    venueName: 'Sun Bowl Stadium',
    season: 'September to November. The 2027 schedule is not posted yet.',
    notes: ['Tailgating is allowed in the surface lots, never in the garages.'],
    scheduleUrl: 'https://utepminers.com/sports/football/schedule',
    ticketsUrl: 'https://utepminers.com/tickets',
    ticketsLine: 'UTEP Athletics, online or at the Eisenberg Family Ticket Office on Glory Road.',
    sources: [{ label: 'UTEP Athletics \u2014 Football schedule', url: 'https://utepminers.com/sports/football/schedule' }],
  },
  {
    id: 'rhinos',
    name: 'El Paso Rhinos',
    sport: 'Hockey',
    level: 'North American Hockey League (NAHL), junior hockey, South Division',
    venueName: '4100 E Paisano, Building B',
    season: 'September to April. The last home series of 2026-27 is Friday and Saturday, April 9 and 10, 2027.',
    notes: ['Home games come in Friday-Saturday pairs against the same team.'],
    scheduleUrl: 'https://www.elpasorhinos.com/schedule-3/',
    ticketsUrl: 'https://www.elpasorhinos.com/single-game-tickets/',
    ticketsLine: 'The Rhinos\u2019 own site.',
    sources: [
      { label: 'El Paso Rhinos \u2014 Home schedule', url: 'https://www.elpasorhinos.com/schedule-3/' },
      { label: 'El Paso Rhinos \u2014 2026-27 schedule (PDF)', url: 'https://www.elpasorhinos.com/wp-content/uploads/2026/06/Rhinos_Schedule.pdf' },
      { label: 'NAHL \u2014 El Paso Rhinos', url: 'https://nahl.com/teams/team-detail.cfm?id=522' },
    ],
  },
  {
    id: 'sun-bowl',
    name: 'The Sun Bowl',
    alert: SUN_BOWL_2026_ALERT,
    sport: 'College football bowl game',
    level: 'The Old El Paso Sun Bowl, the 93rd game in 2026',
    venue: 'sun-bowl-stadium',
    venueName: 'Sun Bowl Stadium',
    season: 'Every year around December 31. The 2026 game is SMU vs. No. 15 UCLA on Thursday, December 31, on CBS.',
    notes: [
      'Old El Paso replaced Tony the Tiger as title sponsor in 2026.',
      'Our Sun Bowl Stadium guide covers UTEP\u2019s regular-season rules. The Sun Bowl game sets its own parking, re-entry and food rules.',
    ],
    venueLinkLabel: 'Stadium guide (UTEP regular-season rules)',
    scheduleUrl: 'https://sunbowl.org/events/sun_bowl_game',
    ticketsUrl: 'https://sunbowl.org/tickets',
    ticketsLine: 'Ticketmaster, linked from the Sun Bowl Association\u2019s site.',
    sources: [
      { label: 'Sun Bowl Association \u2014 SMU and UCLA selected', url: 'https://sunbowl.org/news-and-media/news/sun-bowl-association-selects-smu-and-no-15-ucla-to-play-in-the-93rd-annual-old-el-paso-sun-bowl' },
      { label: 'Sun Bowl Association \u2014 Sun Bowl game', url: 'https://sunbowl.org/events/sun_bowl_game' },
    ],
  },
  {
    id: 'sunland-park-racing',
    name: 'Sunland Park Racetrack & Casino',
    sport: 'Horse racing',
    level: 'Live horse racing, just across the state line in New Mexico',
    venueName: '1200 Futurity Drive, Sunland Park, NM',
    season: 'Live racing starts Friday, January 8, 2027 and runs into April. The track\u2019s own page says through April 11; the New Mexico Racing Commission\u2019s list says April 4.',
    notes: ['Sunland Park is in New Mexico, just west of El Paso, so it runs on the same Mountain Time.'],
    scheduleUrl: 'https://sunland-park.com/racing/',
    ticketsLine: 'At the track.',
    sources: [
      { label: 'Sunland Park Racetrack & Casino \u2014 Racing', url: 'https://sunland-park.com/racing/' },
      { label: 'New Mexico Racing Commission \u2014 2027 race dates (PDF)', url: 'https://www.nmrc.state.nm.us/wp-content/uploads/2026/07/2027-Race-Dates.pdf' },
    ],
  },
];

/** Home dates posted on each team's own schedule page, read Dec 28, 2026. */
export const HOME_DATES: HomeDate[] = [
  { team: 'utep-mbb', date: '2026-12-29', opponent: 'New Mexico Highlands' },
  { team: 'sun-bowl', date: '2026-12-31', opponent: 'SMU vs. UCLA', note: 'The 93rd Sun Bowl' },
  { team: 'utep-mbb', date: '2027-01-02', opponent: 'New Mexico', note: 'Sold out' },
  { team: 'utep-mbb', date: '2027-01-05', opponent: 'Wyoming' },
  { team: 'utep-wbb', date: '2027-01-06', opponent: 'UC Davis' },
  { team: 'sunland-park-racing', date: '2027-01-08', opponent: 'Opening day of live racing' },
  { team: 'utep-wbb', date: '2027-01-09', opponent: 'San Jose State' },
  { team: 'utep-mbb', date: '2027-01-12', opponent: 'Nevada' },
  { team: 'rhinos', date: '2027-01-15', end: '2027-01-16', opponent: 'Lone Star Brahmas' },
  { team: 'utep-wbb', date: '2027-01-16', opponent: 'Nevada' },
  { team: 'utep-mbb', date: '2027-01-23', opponent: 'UC Davis' },
  { team: 'utep-wbb', date: '2027-01-23', opponent: 'Air Force' },
  { team: 'utep-wbb', date: '2027-01-27', opponent: 'UNLV' },
  { team: 'rhinos', date: '2027-01-29', end: '2027-01-30', opponent: 'Shreveport Mudbugs' },
  { team: 'utep-mbb', date: '2027-01-30', opponent: 'San Jose State' },
  { team: 'rhinos', date: '2027-02-05', end: '2027-02-06', opponent: 'Lone Star Brahmas' },
  { team: 'utep-wbb', date: '2027-02-06', opponent: 'Hawai\u2019i' },
  { team: 'utep-mbb', date: '2027-02-09', opponent: 'Grand Canyon' },
  { team: 'rhinos', date: '2027-02-12', end: '2027-02-13', opponent: 'Odessa Jackalopes' },
  { team: 'utep-wbb', date: '2027-02-13', opponent: 'Wyoming' },
  { team: 'utep-mbb', date: '2027-02-17', opponent: 'UNLV' },
  { team: 'utep-wbb', date: '2027-02-24', opponent: 'Grand Canyon' },
  { team: 'utep-mbb', date: '2027-02-27', opponent: 'Hawai\u2019i' },
  { team: 'utep-wbb', date: '2027-03-02', opponent: 'New Mexico' },
  { team: 'rhinos', date: '2027-03-05', end: '2027-03-06', opponent: 'Oklahoma Warriors' },
  { team: 'utep-mbb', date: '2027-03-06', opponent: 'Air Force', note: 'Senior Night' },
  { team: 'rhinos', date: '2027-03-19', end: '2027-03-20', opponent: 'Houston Bulls' },
  { team: 'rhinos', date: '2027-03-26', end: '2027-03-27', opponent: 'Amarillo Wranglers' },
  { team: 'chihuahuas', date: '2027-04-06', opponent: 'Oklahoma City Comets', note: 'Home opener' },
  { team: 'rhinos', date: '2027-04-09', end: '2027-04-10', opponent: 'New Mexico Ice Wolves', note: 'Last home series' },
];

/** Labels for the home-date list (the two UTEP basketball teams share one team card). */
export const DATE_TEAM: Record<string, { label: string; team: string }> = {
  'sun-bowl': { label: 'Sun Bowl', team: 'sun-bowl' },
  'utep-mbb': { label: 'UTEP men\u2019s basketball', team: 'utep-basketball' },
  'utep-wbb': { label: 'UTEP women\u2019s basketball', team: 'utep-basketball' },
  rhinos: { label: 'Rhinos hockey', team: 'rhinos' },
  chihuahuas: { label: 'Chihuahuas baseball', team: 'chihuahuas' },
  'sunland-park-racing': { label: 'Sunland Park racing', team: 'sunland-park-racing' },
};

/** Home dates from a given El Paso day on (a two-day weekend stays until its last day). */
export function upcomingHomeDates(today: string, list: readonly HomeDate[] = HOME_DATES): HomeDate[] {
  return list.filter((d) => (d.end ?? d.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
}
