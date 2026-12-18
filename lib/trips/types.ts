/**
 * Trip planner types. `Feed` is the shape of lib/trips/gtfs.generated.json (built by
 * scripts/trips/build-gtfs.mjs from Metrolink's static GTFS); the rest is the API contract of
 * GET /api/trips, shared by the route handler and the results block.
 */

// ── Feed (the generated JSON) ────────────────────────────────────────────────────────────────────────────────────
export type FeedStop = { id: string; name: string; lat: number; lon: number; url?: string; served: boolean };
export type FeedRoute = { id: string; name: string; code: string; color: string; textColor: string };
/** `days` is a bitmask, Monday = 1 ... Sunday = 64. `add` / `remove` are YYYY-MM-DD exceptions (calendar_dates). */
export type FeedService = { id: string; days: number; start: string; end: string; add: string[]; remove: string[] };
/** `stops` are indices into Feed.stops; `arr` / `dep` are seconds after midnight, one per stop. */
export type FeedTrip = {
  id: string;
  train: string;
  route: number;
  service: number;
  headsign: string;
  dir: number;
  stops: number[];
  arr: number[];
  dep: number[];
};
export type Feed = {
  version: 1;
  meta: { source: string; publisher: string; feedVersion: string; feedStart: string; feedEnd: string; builtOn: string; timezone: string };
  stops: FeedStop[];
  routes: FeedRoute[];
  services: FeedService[];
  trips: FeedTrip[];
};

// ── Search input / output ────────────────────────────────────────────────────────────────────────────────────────
/** `time` is seconds after midnight on `date` (YYYY-MM-DD, Pacific time). */
export type PlanRequest = { origin: string; destination: string; date: string; time: number };

export type LegStop = { name: string; time: string };
export type Leg = {
  train: string;
  line: string;
  lineCode: string;
  color: string;
  textColor: string;
  headsign: string;
  from: string;
  to: string;
  departSec: number;
  arriveSec: number;
  departs: string;
  arrives: string;
  minutes: number;
  /** Every stop of the leg, first and last included. The first shows its departure time, the others their arrival. */
  stops: LegStop[];
};
export type Connection = { at: string; waitMinutes: number };
export type Itinerary = {
  id: string;
  departSec: number;
  arriveSec: number;
  departs: string;
  arrives: string;
  minutes: number;
  duration: string;
  transfers: number;
  legs: Leg[];
  connections: Connection[];
};

export type PlanQuery = {
  origin: string;
  destination: string;
  date: string;
  dateLabel: string;
  /** HH:MM, ready for an <input type="time">. */
  time: string;
  timeLabel: string;
  nextDate: string;
  nextDateLabel: string;
};

export type PlanErrorCode = 'bad_request' | 'unknown_station' | 'same_station' | 'no_schedule';
export type PlanField = 'origin' | 'destination' | 'date' | 'time';

export type PlanResponse =
  | { ok: true; query: PlanQuery; itineraries: Itinerary[]; moreLater: boolean; feed: { version: string; validThrough: string } }
  | { ok: false; code: PlanErrorCode; message: string; field?: PlanField };
