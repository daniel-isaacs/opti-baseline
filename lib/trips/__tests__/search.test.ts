import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEFAULT_LIMIT, MAX_WAIT_SEC, MIN_TRANSFER_SEC, findStop, listStations, normalizeName, planTrips, serviceRunsOn } from '../search.ts';
import {
  addDays,
  clockInput,
  formatClock,
  formatDateLong,
  formatDateShort,
  formatDuration,
  laClock,
  parseClock,
  parseDate,
  resolveWhen,
  weekdayOf,
} from '../time.ts';
import type { Feed, Itinerary, PlanResponse } from '../types.ts';

const feed = JSON.parse(readFileSync(new URL('../gtfs.generated.json', import.meta.url), 'utf8')) as Feed;

const THURSDAY = '2026-12-17';
const SATURDAY = '2026-12-19';
const SUNDAY = '2026-12-20';
const hours = (h: number, m = 0) => h * 3600 + m * 60;
const trips = (r: PlanResponse): Itinerary[] => {
  assert.ok(r.ok, r.ok ? '' : r.message);
  return r.itineraries;
};

// ── Time helpers ─────────────────────────────────────────────────────────────────────────────────────────────────
test('laClock reads Pacific time in winter, summer and at midnight', () => {
  assert.deepEqual(laClock(new Date('2026-12-17T21:19:35Z')), { date: '2026-12-17', seconds: hours(13, 19) + 35, weekday: 4 }); // PST, UTC-8
  assert.deepEqual(laClock(new Date('2026-07-04T06:30:00Z')), { date: '2026-07-03', seconds: hours(23, 30), weekday: 5 }); // PDT, UTC-7
  assert.equal(laClock(new Date('2026-12-17T08:00:00Z')).seconds, 0); // exactly midnight, never "24:00"
});

test('date helpers', () => {
  assert.equal(parseDate('2026-02-31'), null);
  assert.equal(parseDate('2026-2-3'), null);
  assert.deepEqual(parseDate('2028-02-29'), { y: 2028, m: 2, d: 29 });
  assert.equal(weekdayOf(THURSDAY), 4);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(formatDateShort(THURSDAY), 'Thu, Dec 17');
  assert.equal(formatDateLong('2027-12-31'), 'Dec 31, 2027');
});

test('clock and duration formats', () => {
  assert.equal(formatClock(hours(13, 5)), '1:05 PM');
  assert.equal(formatClock(0), '12:00 AM');
  assert.equal(formatClock(hours(12)), '12:00 PM');
  assert.equal(clockInput(hours(9, 7)), '09:07');
  assert.equal(parseClock('23:59'), hours(23, 59));
  assert.equal(parseClock('24:00'), null);
  assert.equal(parseClock('9:60'), null);
  assert.equal(formatDuration(40), '40 min');
  assert.equal(formatDuration(85), '1h 25m');
  assert.equal(formatDuration(120), '2h');
});

test('resolveWhen maps the planner form fields to a date and start time', () => {
  const thu = laClock(new Date('2026-12-17T21:19:35Z')); // Thu 1:19 PM
  const at = (p: Parameters<typeof resolveWhen>[0], now = thu) => resolveWhen(p, now);
  assert.deepEqual(at({}), { date: THURSDAY, seconds: hours(13, 19) });
  assert.deepEqual(at({ when: 'now' }), { date: THURSDAY, seconds: hours(13, 19) });
  assert.deepEqual(at({ when: 'later' }), { date: THURSDAY, seconds: hours(15, 20) });
  assert.deepEqual(at({ when: 'tomorrow' }), { date: '2026-12-18', seconds: 0 });
  assert.deepEqual(at({ when: 'weekend' }), { date: SATURDAY, seconds: 0 });
  assert.deepEqual(at({ day: 'saturday' }), { date: SATURDAY, seconds: 0 });
  assert.deepEqual(at({ day: 'sunday' }), { date: SUNDAY, seconds: 0 });
  assert.deepEqual(at({ day: 'weekday' }), { date: THURSDAY, seconds: hours(13, 19) });
  // metrolinktrains.com's own codes, as submitted by the station-to-station card: 0 = Mon-Fri, 3 = Sat, 4 = Sun
  assert.deepEqual(at({ day: '0' }), { date: THURSDAY, seconds: hours(13, 19) });
  assert.deepEqual(at({ day: '3' }), { date: SATURDAY, seconds: 0 });
  assert.deepEqual(at({ day: '4' }), { date: SUNDAY, seconds: 0 });
  assert.deepEqual(at({ day: 'bogus' }), { date: THURSDAY, seconds: hours(13, 19) }); // unknown means now
  assert.deepEqual(at({ date: '2026-12-21' }), { date: '2026-12-21', seconds: 0 });
  assert.deepEqual(at({ date: THURSDAY }), { date: THURSDAY, seconds: hours(13, 19) });
  assert.deepEqual(at({ date: '2026-12-21', time: '07:45' }), { date: '2026-12-21', seconds: hours(7, 45) });
  assert.deepEqual(at({ time: '18:00' }), { date: THURSDAY, seconds: hours(18) });
  assert.deepEqual(at({ date: 'nope' }), { error: 'date' });
  assert.deepEqual(at({ time: '25:00' }), { error: 'time' });
  const sat = laClock(new Date('2026-12-19T21:00:00Z'));
  const sun = laClock(new Date('2026-12-20T21:00:00Z'));
  assert.equal((at({ day: 'weekday' }, sat) as { date: string }).date, '2026-12-21'); // Saturday -> Monday
  assert.equal((at({ day: 'weekday' }, sun) as { date: string }).date, '2026-12-21'); // Sunday -> Monday
  assert.equal((at({ when: 'weekend' }, sat) as { date: string }).date, SATURDAY); // already the weekend
  const late = laClock(new Date('2026-12-18T07:58:00Z')); // 11:58 PM
  assert.ok((at({ when: 'later' }, late) as { seconds: number }).seconds <= 24 * 3600 - 300); // never runs past the day
});

// ── Feed and calendar ────────────────────────────────────────────────────────────────────────────────────────────
test('station names match across dash styles and spacing', () => {
  const i = findStop(feed, 'Anaheim - ARTIC');
  assert.ok(i >= 0);
  assert.equal(findStop(feed, 'anaheim \u2013 artic'), i);
  assert.equal(findStop(feed, 'Anaheim-ARTIC'), i);
  assert.equal(findStop(feed, 'LAX via FlyAway'), -1); // a bus connection, not a train stop
  assert.equal(normalizeName('  Pomona   \u2014  North '), 'pomona - north');
  assert.equal(listStations(feed).length, feed.stops.filter((s) => s.served).length);
});

test('calendar: weekly pattern, date range and exceptions', () => {
  const withExceptions = feed.services.find((s) => s.remove.length > 0);
  assert.ok(withExceptions, 'the feed should contain at least one holiday exception');
  assert.equal(serviceRunsOn(withExceptions, withExceptions.remove[0]), false);
  const weekday = feed.services.find((s) => s.days & 0b0000100 && !s.remove.includes('2026-12-16')); // runs Wednesdays
  assert.ok(weekday);
  assert.equal(serviceRunsOn(weekday, '2026-12-16'), true);
  assert.equal(serviceRunsOn(weekday, '2026-12-19'), false); // Saturday
  assert.equal(serviceRunsOn(weekday, '2020-01-01'), false); // before the feed starts
});

test('the Riverside Line does not run on weekends (as the Metrolink site says)', () => {
  const riv = feed.routes.findIndex((r) => r.code === 'RIV');
  assert.ok(riv >= 0);
  const on = (date: string) => feed.trips.filter((t) => t.route === riv && serviceRunsOn(feed.services[t.service], date)).length;
  assert.ok(on(THURSDAY) > 0);
  assert.equal(on(SATURDAY), 0);
  assert.equal(on(SUNDAY), 0);
});

// ── Search ───────────────────────────────────────────────────────────────────────────────────────────────────────
test('direct trains: Union Station to Fullerton on a weekday afternoon', () => {
  const r = planTrips(feed, { origin: 'L.A. Union Station', destination: 'Fullerton', date: THURSDAY, time: hours(15) });
  const list = trips(r);
  assert.ok(list.length > 0 && list.length <= DEFAULT_LIMIT);
  assert.ok(r.ok && r.query.dateLabel === 'Thu, Dec 17' && r.query.time === '15:00' && r.query.timeLabel === '3:00 PM');
  for (const it of list) {
    assert.ok(it.departSec >= hours(15));
    assert.equal(it.legs[0].from, 'L.A. Union Station');
    assert.equal(it.legs[it.legs.length - 1].to, 'Fullerton');
  }
  assert.ok(list.some((it) => it.transfers === 0), 'Fullerton is on direct lines from Union Station');
});

test('one transfer: Perris - South to Lancaster changes at Union Station', () => {
  const list = trips(planTrips(feed, { origin: 'Perris - South', destination: 'Lancaster', date: THURSDAY, time: hours(6) }));
  assert.ok(list.length > 0);
  for (const it of list) {
    assert.equal(it.transfers, 1);
    assert.equal(it.connections.length, 1);
    assert.equal(it.connections[0].at, 'L.A. Union Station');
  }
});

test('every itinerary is internally consistent, and no result is beaten by another', () => {
  const names = [
    'L.A. Union Station', 'Fullerton', 'Anaheim - ARTIC', 'Oceanside', 'Lancaster', 'Riverside - Downtown',
    'San Bernardino - Downtown', 'Perris - South', 'Ventura - East', 'Pomona - North', 'Burbank Airport - South (VC Line)', 'Redlands - University',
  ];
  let checked = 0;
  for (const date of [THURSDAY, SATURDAY, SUNDAY]) {
    const active = (train: string) => feed.trips.find((t) => t.train === train && serviceRunsOn(feed.services[t.service], date));
    for (const origin of names) {
      for (const destination of names) {
        if (origin === destination) continue;
        for (const time of [0, hours(8), hours(17, 30)]) {
          const r = planTrips(feed, { origin, destination, date, time }, 20);
          assert.ok(r.ok, `${origin} -> ${destination}: ${r.ok ? '' : r.message}`);
          const list = r.itineraries;
          for (let k = 0; k < list.length; k++) {
            const it = list[k];
            const label = `${date} ${origin} -> ${destination} @${time}`;
            assert.ok(it.departSec >= time, `${label}: leaves before the requested time`);
            assert.ok(it.arriveSec > it.departSec, `${label}: arrives before it leaves`);
            assert.equal(it.transfers, it.legs.length - 1, label);
            assert.equal(it.connections.length, it.transfers, label);
            assert.equal(it.legs[0].from, r.query.origin, label);
            assert.equal(it.legs[it.legs.length - 1].to, r.query.destination, label);
            assert.equal(it.legs[0].departSec, it.departSec, label);
            assert.equal(it.legs[it.legs.length - 1].arriveSec, it.arriveSec, label);
            it.legs.forEach((leg, n) => {
              assert.ok(active(leg.train), `${label}: train ${leg.train} does not run on ${date}`);
              assert.ok(leg.arriveSec > leg.departSec && leg.stops.length >= 2, label);
              if (n > 0) {
                assert.equal(it.legs[n - 1].to, leg.from, `${label}: legs do not connect`);
                const wait = leg.departSec - it.legs[n - 1].arriveSec;
                assert.ok(wait >= MIN_TRANSFER_SEC && wait <= MAX_WAIT_SEC, `${label}: ${wait}s between trains`);
                assert.equal(it.connections[n - 1].waitMinutes, Math.round(wait / 60), label);
              }
            });
            if (k) {
              const prev = list[k - 1];
              assert.ok(it.departSec >= prev.departSec, `${label}: not sorted by departure`);
              assert.ok(it.arriveSec > prev.arriveSec, `${label}: a later train that arrives no later should have replaced the earlier one`);
            }
          }
          checked++;
        }
      }
    }
  }
  assert.ok(checked > 1000);
});

test('the first result arrives no later than a brute-force scan of the raw timetable', () => {
  const date = THURSDAY;
  const stopOf = (name: string) => feed.stops.findIndex((s) => s.name === name);
  const pairs: [string, string][] = [
    ['L.A. Union Station', 'Fullerton'], ['Fullerton', 'L.A. Union Station'], ['Anaheim - ARTIC', 'Oceanside'],
    ['San Bernardino - Downtown', 'L.A. Union Station'], ['Lancaster', 'L.A. Union Station'], ['Pomona - North', 'Claremont'],
  ];
  for (const [o, d] of pairs) {
    for (const time of [hours(5), hours(9), hours(16, 45), hours(21)]) {
      let naive: number | null = null;
      for (const t of feed.trips) {
        if (!serviceRunsOn(feed.services[t.service], date)) continue;
        const i = t.stops.indexOf(stopOf(o));
        const j = t.stops.indexOf(stopOf(d));
        if (i < 0 || j <= i || t.dep[i] < time) continue;
        naive = naive === null ? t.arr[j] : Math.min(naive, t.arr[j]);
      }
      const list = trips(planTrips(feed, { origin: o, destination: d, date, time }));
      if (naive !== null) {
        assert.ok(list.length > 0, `${o} -> ${d} @${time}: a direct train exists but nothing was returned`);
        assert.ok(list[0].arriveSec <= naive, `${o} -> ${d} @${time}: planner ${list[0].arriveSec} vs direct ${naive}`);
      }
    }
  }
});

test('after the last train there is nothing more today, and the response says so', () => {
  const r = planTrips(feed, { origin: 'L.A. Union Station', destination: 'Fullerton', date: THURSDAY, time: hours(23, 59) });
  assert.ok(r.ok);
  assert.equal(r.itineraries.length, 0);
  assert.equal(r.moreLater, false);
  assert.equal(r.query.nextDate, '2026-12-18');
});

test('a limit hides later trains and reports that there are more', () => {
  const r = planTrips(feed, { origin: 'L.A. Union Station', destination: 'Fullerton', date: THURSDAY, time: 0 }, 3);
  assert.ok(r.ok);
  assert.equal(r.itineraries.length, 3);
  assert.equal(r.moreLater, true);
});

test('errors are specific and name the field', () => {
  const base = { date: THURSDAY, time: hours(8) };
  const code = (origin: string, destination: string, over: Partial<typeof base> = {}) => planTrips(feed, { origin, destination, ...base, ...over });
  const a = code('Fullerton', 'Fullerton');
  assert.ok(!a.ok && a.code === 'same_station' && a.field === 'destination');
  const b = code('LAX via FlyAway', 'Fullerton');
  assert.ok(!b.ok && b.code === 'unknown_station' && b.field === 'origin' && b.message.includes('LAX via FlyAway'));
  const c = code('Fullerton', 'ONT Connect');
  assert.ok(!c.ok && c.code === 'unknown_station' && c.field === 'destination');
  const d = code('', 'Fullerton');
  assert.ok(!d.ok && d.code === 'bad_request' && d.field === 'origin');
  const e = code('Fullerton', 'Oceanside', { date: '2026-13-40' });
  assert.ok(!e.ok && e.code === 'bad_request' && e.field === 'date');
  const f = code('Fullerton', 'Oceanside', { date: '2030-01-01' });
  assert.ok(!f.ok && f.code === 'no_schedule' && f.message.includes('Dec 31, 2027'));
});

test('Arrow trains are labelled Arrow; the through trains to Redlands stay on the San Bernardino Line', () => {
  const toRedlands = trips(planTrips(feed, { origin: 'San Bernardino - Downtown', destination: 'Redlands - University', date: THURSDAY, time: hours(6) }));
  assert.ok(toRedlands.length > 0);
  for (const it of toRedlands) assert.equal(it.legs[0].line, 'Arrow');

  // The rule, checked against every trip: calls at Redlands and never reaches Union Station = Arrow.
  const laus = feed.stops.findIndex((s) => s.name === 'L.A. Union Station');
  const redlands = new Set(feed.stops.flatMap((s, i) => (s.name.startsWith('Redlands') ? [i] : [])));
  let arrow = 0;
  let through = 0;
  for (const t of feed.trips) {
    if (!t.stops.some((s) => redlands.has(s))) continue;
    if (t.stops.includes(laus)) {
      through++;
      assert.equal(feed.routes[t.route].name, 'San Bernardino Line', `through train ${t.train} runs from Union Station`);
    } else {
      arrow++;
      assert.equal(feed.routes[t.route].name, 'Arrow', `train ${t.train} is an Arrow shuttle`);
    }
  }
  assert.ok(arrow > 0 && through > 0, `${arrow} Arrow trips, ${through} through trains`);

  // Trains that never go near Redlands keep their own line.
  const sb = trips(planTrips(feed, { origin: 'L.A. Union Station', destination: 'Claremont', date: THURSDAY, time: hours(6) }));
  assert.ok(sb.length > 0 && sb.every((it) => it.legs.every((l) => l.line === 'San Bernardino Line')));
});
