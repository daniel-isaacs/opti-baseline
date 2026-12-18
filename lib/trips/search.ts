/**
 * Station-to-station search over Metrolink's static schedule (GTFS).
 *
 * Pure functions of (feed, request): no I/O, no framework imports, so it runs in the route handler, in tests and
 * could back a Mark tool unchanged.
 *
 * What it does: finds every direct train and every one-transfer trip that day, drops any trip that another is
 * at least as good as (leaves no earlier, arrives no later, no more transfers) and returns the next few from the
 * requested time. It uses the published timetable only: no live delays, no bus or Amtrak connections.
 */
import type { Connection, Feed, FeedService, FeedTrip, Itinerary, Leg, PlanField, PlanErrorCode, PlanRequest, PlanResponse } from './types.ts';
import { addDays, clockInput, formatClock, formatDateLong, formatDateShort, formatDuration, parseDate, weekdayOf } from './time.ts';

/** Shortest change between two trains. Timed connections are not modelled, only this minimum. */
export const MIN_TRANSFER_SEC = 6 * 60;
/** Longest wait that still counts as a reasonable change. */
export const MAX_WAIT_SEC = 90 * 60;
export const DEFAULT_LIMIT = 8;

/** Lower-case, one dash style, one spacing style: "Anaheim \u2013 ARTIC" finds "Anaheim - ARTIC". */
export function normalizeName(s: string): string {
  return s
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s*-\s*/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const nameIndex = new WeakMap<Feed, Map<string, number>>();

/** Index of the stop with this name, or -1. */
export function findStop(feed: Feed, name: string): number {
  let idx = nameIndex.get(feed);
  if (!idx) {
    idx = new Map(feed.stops.map((s, i) => [normalizeName(s.name), i]));
    nameIndex.set(feed, idx);
  }
  return idx.get(normalizeName(name)) ?? -1;
}

/** The stations a rider can pick: every stop that has at least one train, in the feed's (alphabetical) order. */
export function listStations(feed: Feed): string[] {
  return feed.stops.filter((s) => s.served).map((s) => s.name);
}

/** Does this service run on the date? Exceptions (holidays, added service) win over the weekly pattern. */
export function serviceRunsOn(service: FeedService, date: string): boolean {
  if (service.remove.includes(date)) return false;
  if (service.add.includes(date)) return true;
  if (date < service.start || date > service.end) return false;
  // `days`: Monday = bit 0 ... Sunday = bit 6. weekdayOf: Sunday = 0.
  return (service.days & (1 << ((weekdayOf(date) + 6) % 7))) !== 0;
}

/** The last date the calendar covers (shown when someone asks for a day with no data). */
export function lastServiceDate(feed: Feed): string {
  return feed.services.reduce((max, s) => (s.end > max ? s.end : max), '');
}

const fail = (code: PlanErrorCode, message: string, field?: PlanField): PlanResponse => ({ ok: false, code, message, ...(field ? { field } : {}) });

type Hop = { trip: FeedTrip; from: number; to: number };
type Candidate = { hops: Hop[]; depart: number; arrive: number; transfers: number; wait: number };

function buildLeg(feed: Feed, hop: Hop): Leg {
  const { trip, from, to } = hop;
  const route = feed.routes[trip.route];
  const stops = [];
  for (let p = from; p <= to; p++) stops.push({ name: feed.stops[trip.stops[p]].name, time: formatClock(p === from ? trip.dep[p] : trip.arr[p]) });
  return {
    train: trip.train,
    line: route.name,
    lineCode: route.code,
    color: route.color,
    textColor: route.textColor,
    headsign: trip.headsign,
    from: stops[0].name,
    to: stops[stops.length - 1].name,
    departSec: trip.dep[from],
    arriveSec: trip.arr[to],
    departs: formatClock(trip.dep[from]),
    arrives: formatClock(trip.arr[to]),
    minutes: Math.round((trip.arr[to] - trip.dep[from]) / 60),
    stops,
  };
}

function buildItinerary(feed: Feed, c: Candidate): Itinerary {
  const legs = c.hops.map((h) => buildLeg(feed, h));
  const connections: Connection[] = c.hops.slice(1).map((h, i) => ({
    at: legs[i].to,
    waitMinutes: Math.round((h.trip.dep[h.from] - c.hops[i].trip.arr[c.hops[i].to]) / 60),
  }));
  const minutes = Math.round((c.arrive - c.depart) / 60);
  return {
    id: `${legs.map((l) => l.train).join('+')}@${clockInput(c.depart)}`,
    departSec: c.depart,
    arriveSec: c.arrive,
    departs: formatClock(c.depart),
    arrives: formatClock(c.arrive),
    minutes,
    duration: formatDuration(minutes),
    transfers: c.transfers,
    legs,
    connections,
  };
}

/** Trips that leave `origin` on or after `req.time`, best first. */
export function planTrips(feed: Feed, req: PlanRequest, limit: number = DEFAULT_LIMIT): PlanResponse {
  if (!parseDate(req.date)) return fail('bad_request', 'Pick a valid date.', 'date');
  if (!req.origin.trim()) return fail('bad_request', 'Pick the station you are leaving from.', 'origin');
  if (!req.destination.trim()) return fail('bad_request', 'Pick the station you are going to.', 'destination');

  const o = findStop(feed, req.origin);
  const d = findStop(feed, req.destination);
  if (o < 0 || !feed.stops[o].served) {
    return fail('unknown_station', `${req.origin} isn't a stop on Metrolink's train schedule. Pick one of the train stations from the list.`, 'origin');
  }
  if (d < 0 || !feed.stops[d].served) {
    return fail('unknown_station', `${req.destination} isn't a stop on Metrolink's train schedule. Pick one of the train stations from the list.`, 'destination');
  }
  if (o === d) return fail('same_station', 'Pick two different stations.', 'destination');

  const active = feed.trips.filter((t) => serviceRunsOn(feed.services[t.service], req.date));
  if (!active.length) {
    return fail('no_schedule', `We don't have train times for ${formatDateShort(req.date)}. The schedule in this demo runs through ${formatDateLong(lastServiceDate(feed))}.`, 'date');
  }

  // Which active trips call at each stop, and where in the trip.
  const callsAt = new Map<number, { trip: FeedTrip; pos: number }[]>();
  for (const trip of active) {
    trip.stops.forEach((s, pos) => {
      const list = callsAt.get(s);
      if (list) list.push({ trip, pos });
      else callsAt.set(s, [{ trip, pos }]);
    });
  }

  const found = new Map<string, Candidate>();
  const add = (c: Candidate) => {
    const key = c.hops.map((h) => h.trip.id).join('>');
    const have = found.get(key);
    // The same two trains can connect at more than one station: keep the shorter wait.
    if (!have || c.arrive < have.arrive || (c.arrive === have.arrive && c.wait < have.wait)) found.set(key, c);
  };

  for (const a of active) {
    const i = a.stops.indexOf(o);
    if (i < 0) continue;
    const j = a.stops.indexOf(d, i + 1);
    if (j > i) {
      add({ hops: [{ trip: a, from: i, to: j }], depart: a.dep[i], arrive: a.arr[j], transfers: 0, wait: 0 });
      continue; // this train already goes all the way
    }
    for (let k = i + 1; k < a.stops.length; k++) {
      const change = a.stops[k];
      const ready = a.arr[k] + MIN_TRANSFER_SEC;
      let best: { b: FeedTrip; m: number; n: number } | null = null;
      for (const { trip: b, pos: m } of callsAt.get(change) ?? []) {
        if (b === a || b.dep[m] < ready || b.dep[m] - a.arr[k] > MAX_WAIT_SEC) continue;
        const n = b.stops.indexOf(d, m + 1);
        if (n < 0) continue;
        if (!best || b.arr[n] < best.b.arr[best.n] || (b.arr[n] === best.b.arr[best.n] && b.dep[m] > best.b.dep[best.m])) best = { b, m, n };
      }
      if (best) {
        add({
          hops: [
            { trip: a, from: i, to: k },
            { trip: best.b, from: best.m, to: best.n },
          ],
          depart: a.dep[i],
          arrive: best.b.arr[best.n],
          transfers: 1,
          wait: best.b.dep[best.m] - a.arr[k],
        });
      }
    }
  }

  const all = [...found.values()];
  // A trip is dropped when another leaves no earlier, arrives no later and is strictly better in at least one way.
  const dominated = (j: Candidate) =>
    all.some((i) => i !== j && i.depart >= j.depart && i.arrive <= j.arrive && (i.depart > j.depart || i.arrive < j.arrive || i.transfers < j.transfers));
  const best = all.filter((c) => !dominated(c)).sort((x, y) => x.depart - y.depart || x.arrive - y.arrive || x.transfers - y.transfers);

  const upcoming = best.filter((c) => c.depart >= req.time);
  const shown = upcoming.slice(0, Math.max(1, limit));
  const next = addDays(req.date, 1);
  return {
    ok: true,
    query: {
      origin: feed.stops[o].name,
      destination: feed.stops[d].name,
      date: req.date,
      dateLabel: formatDateShort(req.date),
      time: clockInput(req.time),
      timeLabel: formatClock(req.time),
      nextDate: next,
      nextDateLabel: formatDateShort(next),
    },
    itineraries: shown.map((c) => buildItinerary(feed, c)),
    moreLater: upcoming.length > shown.length,
    feed: { version: feed.meta.feedVersion, validThrough: lastServiceDate(feed) },
  };
}
