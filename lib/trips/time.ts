/**
 * Date / time helpers for the trip planner. Metrolink runs on Pacific time, so "now" is always read in
 * America/Los_Angeles, whatever the server's own zone is (a Vercel / Optimizely host runs in UTC).
 * Dates are plain YYYY-MM-DD strings and clock times are seconds after midnight, so nothing else
 * depends on a time zone. Plain TypeScript with no imports: runs under `node --test` as well.
 */

export const TIMEZONE = 'America/Los_Angeles';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n: number) => String(n).padStart(2, '0');

export type LaClock = { date: string; seconds: number; weekday: number };

/** The current date, seconds after midnight and weekday (0 = Sunday) in Pacific time. */
export function laClock(now: Date = new Date()): LaClock {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const date = `${get('year')}-${pad(get('month'))}-${pad(get('day'))}`;
  return { date, seconds: (get('hour') % 24) * 3600 + get('minute') * 60 + get('second'), weekday: weekdayOf(date) };
}

/** Validates a real calendar date ("2026-02-31" is rejected). */
export function parseDate(s: string | null | undefined): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? { y, m, d } : null;
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekdayOf(date: string): number {
  const p = parseDate(date);
  return p ? new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay() : 0;
}

export function addDays(date: string, n: number): string {
  const p = parseDate(date);
  if (!p) return date;
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** "Thu, Dec 17" (the brand's short date). */
export function formatDateShort(date: string): string {
  const p = parseDate(date);
  return p ? `${WEEKDAYS[weekdayOf(date)]}, ${MONTHS[p.m - 1]} ${p.d}` : date;
}

/** "Dec 31, 2027". */
export function formatDateLong(date: string): string {
  const p = parseDate(date);
  return p ? `${MONTHS[p.m - 1]} ${p.d}, ${p.y}` : date;
}

/** "1:05 PM". */
export function formatClock(sec: number): string {
  const total = Math.round(sec / 60);
  const h24 = Math.floor(total / 60) % 24;
  return `${h24 % 12 || 12}:${pad(total % 60)} ${h24 < 12 ? 'AM' : 'PM'}`;
}

/** "13:05", the value format of <input type="time">. */
export function clockInput(sec: number): string {
  const total = Math.min(Math.max(Math.round(sec / 60), 0), 24 * 60 - 1);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** "13:05" -> seconds after midnight, or null when it is not a valid 24-hour time. */
export function parseClock(s: string | null | undefined): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(s ?? '');
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 3600 + m * 60 : null;
}

/** "40 min", "1h 25m", "2h" (the brand's duration formats). */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export type WhenParams = { when?: string | null; day?: string | null; date?: string | null; time?: string | null };

/** Day codes of metrolinktrains.com's own schedule form, which the station-to-station card submits: 0 = Mon-Fri, 3 = Sat, 4 = Sun. */
const DAY_CODES: Record<string, string> = { '0': 'weekday', '3': 'saturday', '4': 'sunday' };

/**
 * Turns the planner form's "when" fields into one date + start time.
 *   date / time   an explicit choice (a time alone means today; a future date with no time starts at the first train)
 *   when          now | later (about two hours from now) | tomorrow | weekend   (the hero planner's "Leave" menu)
 *   day           weekday | saturday | sunday, or the codes metrolinktrains.com uses: 0 | 3 | 4 (the station-to-station card)
 * Anything else means "now".
 */
export function resolveWhen(p: WhenParams, now: LaClock): { date: string; seconds: number } | { error: 'date' | 'time' } {
  const nowSec = Math.floor(now.seconds / 60) * 60;
  const time = p.time ? parseClock(p.time) : null;
  if (p.time && time === null) return { error: 'time' };

  if (p.date) {
    if (!parseDate(p.date)) return { error: 'date' };
    return { date: p.date, seconds: time ?? (p.date === now.date ? nowSec : 0) };
  }
  if (time !== null) return { date: now.date, seconds: time };

  const ahead = (delta: number) => ({ date: addDays(now.date, delta), seconds: delta === 0 ? nowSec : 0 });
  const until = (weekday: number) => (weekday - now.weekday + 7) % 7;

  if (p.when && p.when !== 'now') {
    if (p.when === 'tomorrow') return ahead(1);
    if (p.when === 'weekend') return ahead(now.weekday === 6 || now.weekday === 0 ? 0 : until(6));
    if (p.when === 'later') return { date: now.date, seconds: Math.min(Math.ceil((nowSec + 2 * 3600) / 300) * 300, 24 * 3600 - 300) };
  }
  const day = DAY_CODES[p.day ?? ''] ?? p.day;
  if (day === 'saturday') return ahead(until(6));
  if (day === 'sunday') return ahead(until(0));
  if (day === 'weekday') return ahead(now.weekday === 6 ? 2 : now.weekday === 0 ? 1 : 0);
  return { date: now.date, seconds: nowSec };
}
