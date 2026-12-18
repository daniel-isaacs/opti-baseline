import type { NextRequest } from 'next/server';
import { feed } from '@/lib/trips/data';
import { DEFAULT_LIMIT, planTrips } from '@/lib/trips/search';
import { laClock, resolveWhen } from '@/lib/trips/time';
import type { PlanResponse } from '@/lib/trips/types';

/**
 * GET /api/trips: station-to-station trains from Metrolink's published schedule (see lib/trips).
 *
 *   origin, destination   station names exactly as in the planner's menus (dash style and case are forgiven)
 *   date  YYYY-MM-DD      time  HH:MM (24 h)       explicit choice, Pacific time
 *   when  now|later|tomorrow|weekend               the hero planner's "Leave" menu
 *   day   weekday|saturday|sunday                  the station-to-station card's day picker
 *   limit 1-12                                     trips to return (default 8)
 *
 * With neither date/time nor when/day the search starts now (Pacific time). Read-only and public: no keys, no
 * cookies. Answers that depend on "now" are never cached; a fully specified query may be cached for five minutes.
 *
 * Status: 200 for every answer to a well-formed question, including "that is not a train station" and "no schedule for
 * that day" (ok: false, with a message the page shows as is). 400 only for a malformed request (bad date or time,
 * a missing station). The home page planner offers stops that trains do not serve (LAX FlyAway, ONT Connect), so
 * answering those with a 4xx would put a red error in the rider's browser console for a normal case.
 */
const clean = (v: string | null) => (v ?? '').trim().slice(0, 80);
const clampInt = (v: string | null, min: number, max: number, fallback: number) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const when = resolveWhen({ when: q.get('when'), day: q.get('day'), date: q.get('date'), time: q.get('time') }, laClock());

  const body: PlanResponse =
    'error' in when
      ? { ok: false, code: 'bad_request', field: when.error, message: when.error === 'date' ? 'Pick a valid date.' : 'Pick a valid time, like 8:30 AM.' }
      : planTrips(
          feed,
          { origin: clean(q.get('origin')), destination: clean(q.get('destination')), date: when.date, time: when.seconds },
          clampInt(q.get('limit'), 1, 12, DEFAULT_LIMIT),
        );

  const cacheable = body.ok && Boolean(q.get('date') && q.get('time'));
  return Response.json(body, {
    status: body.ok || body.code !== 'bad_request' ? 200 : 400,
    headers: { 'Cache-Control': cacheable ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store' },
  });
}
