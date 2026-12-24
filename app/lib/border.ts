/**
 * El Paso area border wait times from U.S. Customs and Border Protection's
 * public feed (bwt.cbp.gov/api/bwtnew): free, no key. CBP measures the wait
 * to enter the United States, so every number here is northbound.
 *
 * The feed is one JSON array with a row per crossing. Every value in it is a
 * string, and a lane that is not reporting says so in operational_status
 * ("Lanes Closed", "N/A", "Update Pending") with empty minutes. We read it
 * defensively and never fill a gap: a lane without a number shows its status.
 *
 * Runs on the server and is cached for 5 minutes. If CBP is slow, down or
 * changes the format, getBorderWaits() returns null and the page shows a note
 * with a link to CBP's own page instead of numbers.
 */

const FEED = 'https://bwt.cbp.gov/api/bwtnew';

export const CBP_SOURCE = {
  name: 'U.S. Customs and Border Protection',
  url: 'https://bwt.cbp.gov/',
};

/** El Paso port crossings (2402xx), Tornillo (2404xx) and Santa Teresa (2408xx), in the order we show them. */
const ORDER = ['240202', '240201', '240204', '240203', '240401'];
const PREFIXES = ['2402', '2404', '2408'];

export type LaneKind = 'standard' | 'sentri' | 'ready';

export type LaneWait = {
  kind: LaneKind;
  /** Minutes, or null when CBP gave no number. */
  minutes: number | null;
  lanesOpen: number | null;
  /** CBP's own word for the lane: "delay", "no delay", "Lanes Closed", "N/A", "Update Pending"... */
  status: string;
  /** CBP's own time stamp for the lane, e.g. "At 9:00 pm MST". */
  updated: string;
};

export type Crossing = {
  portNumber: string;
  /** "Paso Del Norte (PDN)", "Tornillo" ... */
  name: string;
  portName: string;
  hours: string;
  portStatus: string;
  /** CBP's own note for the crossing, often about lanes, construction or cargo hours. */
  notice: string;
  /** Lanes for cars. Empty when the crossing has no passenger lanes. */
  cars: LaneWait[];
  /** Lanes for people on foot. Empty when the crossing has no pedestrian lanes. */
  walk: LaneWait[];
};

export type BorderReport = {
  crossings: Crossing[];
  /** When CBP last wrote the feed, as CBP gives it, e.g. "12/23/2026 at 21:23:31". */
  updated: string;
};

type Raw = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const num = (v: unknown): number | null => {
  const s = str(v);
  if (!/^\d+$/.test(s)) return null;
  return Number(s);
};
const obj = (v: unknown): Raw | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null);

/** A lane the crossing does not have at all ("N/A" with no number) is left out. */
function lane(group: Raw | null, key: string, kind: LaneKind): LaneWait | null {
  const l = obj(group?.[key]);
  if (!l) return null;
  const status = str(l.operational_status);
  const minutes = num(l.delay_minutes);
  if (minutes === null && (status === '' || status.toUpperCase() === 'N/A')) return null;
  return { kind, minutes, lanesOpen: num(l.lanes_open), status, updated: str(l.update_time) };
}

function lanes(group: Raw | null, keys: [string, LaneKind][]): LaneWait[] {
  if (!group || str(group.maximum_lanes).toUpperCase() === 'N/A') return [];
  return keys.map(([k, kind]) => lane(group, k, kind)).filter((l): l is LaneWait => l !== null);
}

function toCrossing(row: Raw): Crossing | null {
  const portNumber = str(row.port_number);
  const portName = str(row.port_name);
  const crossingName = str(row.crossing_name);
  const inArea = PREFIXES.some((p) => portNumber.startsWith(p)) || /santa teresa/i.test(`${portName} ${crossingName}`);
  if (!inArea) return null;
  // The feed has a row for the El Paso port as a whole with no crossing name; the bridges have their own rows.
  if (!crossingName) return null;
  const cars = lanes(obj(row.passenger_vehicle_lanes), [
    ['standard_lanes', 'standard'],
    ['NEXUS_SENTRI_lanes', 'sentri'],
    ['ready_lanes', 'ready'],
  ]);
  const walk = lanes(obj(row.pedestrian_lanes), [
    ['standard_lanes', 'standard'],
    ['ready_lanes', 'ready'],
  ]);
  if (cars.length === 0 && walk.length === 0) return null;
  return {
    portNumber,
    name: crossingName,
    portName,
    hours: str(row.hours),
    portStatus: str(row.port_status),
    notice: str(row.construction_notice),
    cars,
    walk,
  };
}

/** "12/23/2026" + "21:23:31" → "Dec. 23 at 9:23 p.m."; anything else is passed through as CBP wrote it. */
function friendlyStamp(date: string, time: string): string {
  const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
  const t = /^(\d{1,2}):(\d{2})/.exec(time);
  if (!d || !t) return [date, time].filter(Boolean).join(' ');
  const months = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  const month = months[Number(d[1]) - 1];
  const hour24 = Number(t[1]);
  if (!month || hour24 > 23) return [date, time].join(' ');
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${month} ${Number(d[2])} at ${hour}:${t[2]} ${hour24 < 12 ? 'a.m.' : 'p.m.'}`;
}

function rank(c: Crossing): number {
  const i = ORDER.indexOf(c.portNumber);
  return i === -1 ? ORDER.length : i;
}

export async function getBorderWaits(): Promise<BorderReport | null> {
  try {
    const res = await fetch(FEED, {
      headers: { Accept: 'application/json', 'User-Agent': 'elpaso.fyi border wait times page' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return null;
    const rows = data.map(obj).filter((r): r is Raw => r !== null);
    const crossings = rows
      .map(toCrossing)
      .filter((c): c is Crossing => c !== null)
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    if (crossings.length === 0) return null;
    const first = rows.find((r) => PREFIXES.some((p) => str(r.port_number).startsWith(p))) ?? rows[0];
    const date = str(first?.date);
    const time = str(first?.time);
    return { crossings, updated: friendlyStamp(date, time) };
  } catch {
    return null;
  }
}
