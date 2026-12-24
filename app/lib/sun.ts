/**
 * Sunset in El Paso for a given date, from the standard sunrise equation
 * (the same approximation NOAA's simple calculators use). Good to a minute or two,
 * which is all a "be at the overlook by" time needs.
 */

const LAT = 31.7619;
const LNG = -106.485;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Sunrise and sunset as Dates (instants), for the calendar date given as YYYY-MM-DD. */
export function sunTimes(isoDate: string): { rise: Date; set: Date } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const jdMidnight = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5;
  // Days since J2000 for this calendar date (noon UTC), so the solar noon found below
  // falls on the date asked for and not the day after.
  const n = Math.round(jdMidnight + 0.5 - 2451545.0);
  const jStar = n - LNG / 360;
  const M = (357.5291 + 0.98560028 * jStar) % 360;
  const C = 1.9148 * Math.sin(rad(M)) + 0.02 * Math.sin(rad(2 * M)) + 0.0003 * Math.sin(rad(3 * M));
  const lambda = (M + C + 180 + 102.9372) % 360;
  const jTransit = 2451545.0 + jStar + 0.0053 * Math.sin(rad(M)) - 0.0069 * Math.sin(rad(2 * lambda));
  const sinDec = Math.sin(rad(lambda)) * Math.sin(rad(23.4397));
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosW = (Math.sin(rad(-0.833)) - Math.sin(rad(LAT)) * sinDec) / (Math.cos(rad(LAT)) * cosDec);
  const w = deg(Math.acos(cosW));
  const toDate = (j: number) => new Date((j - 2440587.5) * 86400000);
  return { rise: toDate(jTransit - w / 360), set: toDate(jTransit + w / 360) };
}

/** Sunset as a Date (an instant), for the calendar date given as YYYY-MM-DD. */
export function sunsetOn(isoDate: string): Date {
  return sunTimes(isoDate).set;
}

/**
 * True between sunrise and sunset in El Paso, using that day's own sunrise and
 * sunset as instants, so it stays right on the daylight saving weekends.
 */
export function isDaylight(when: Date = new Date()): boolean {
  const today = when.toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
  const { rise, set } = sunTimes(today);
  return when >= rise && when < set;
}

/** "5:06 PM" in El Paso's own time zone. */
export function elPasoClock(when: Date): string {
  return when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver' });
}
