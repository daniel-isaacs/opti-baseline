/**
 * Trip planner data: Metrolink's static GTFS feed -> lib/trips/gtfs.generated.json
 *
 *   node scripts/trips/build-gtfs.mjs                    # download the current feed, write the JSON
 *   node scripts/trips/build-gtfs.mjs --zip ./gtfs.zip   # build from a local zip instead
 *   node scripts/trips/build-gtfs.mjs --check            # build + report, write nothing
 *
 * Source: https://metrolinktrains.com/about/gtfs/ (Metrolink updates it about 5 times a year; re-run and commit
 * the JSON when it changes). No dependencies: a small ZIP reader (node:zlib) and CSV parser live in this file.
 *
 * Output shape (see lib/trips/types.ts): stops, routes, services (calendar + exceptions) and trips with
 * per-stop arrival / departure seconds after midnight. Only what the planner needs is kept; shapes.txt and the
 * fare tables are left out on purpose (fares are not shown until they are checked against Metrolink's fare page).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(ROOT, 'lib', 'trips', 'gtfs.generated.json');
const FEED_URL = 'https://metrolinktrains.com/globalassets/about/gtfs/gtfs.zip';

const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const opt = (n) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : undefined;
};

// Brand line names (Metrolink brand guide) and codes, keyed by the feed's route_id.
const LINES = {
  'Antelope Valley Line': { name: 'Antelope Valley Line', code: 'AV' },
  'Ventura County Line': { name: 'Ventura County Line', code: 'VC' },
  'Orange County Line': { name: 'Orange County Line', code: 'OC' },
  'Riverside Line': { name: 'Riverside Line', code: 'RIV' },
  'San Bernardino Line': { name: 'San Bernardino Line', code: 'SB' },
  '91 Line': { name: '91/Perris Valley Line', code: '91/PV' },
  'Inland Emp.-Orange Co. Line': { name: 'Inland Empire\u2013OC Line', code: 'IEOC' },
};

// ── ZIP (stored + deflate, which is all a GTFS zip uses) ─────────────────────────────────────────────────────────
function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Not a ZIP file (no end-of-central-directory record).');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map();
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Corrupt ZIP central directory.');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28);
    const elen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const lho = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    p += 46 + nlen + elen + clen;
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
    const data = buf.subarray(start, start + csize);
    if (method !== 0 && method !== 8) throw new Error(`${name}: unsupported compression method ${method}.`);
    files.set(name, () => (method === 0 ? data : inflateRawSync(data)).toString('utf8'));
  }
  return files;
}

// ── CSV ──────────────────────────────────────────────────────────────────────────────────────────────────────────
function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [head, ...rest] = rows;
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const secs = (t) => {
  const [h, m, s = 0] = t.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};
const isoDate = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const DAY_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// ── Build ────────────────────────────────────────────────────────────────────────────────────────────────────────
async function load() {
  const zipPath = opt('zip');
  if (zipPath) return { buf: readFileSync(zipPath), source: `file:${zipPath}` };
  const res = await fetch(FEED_URL, { headers: { 'user-agent': 'Mozilla/5.0 (metrolink-demo trip planner build)' } });
  if (!res.ok) throw new Error(`Download failed: HTTP ${res.status} ${res.statusText} (${FEED_URL}). Use --zip <file> with a copy of the feed.`);
  return { buf: Buffer.from(await res.arrayBuffer()), source: FEED_URL };
}

const { buf, source } = await load();
const zip = readZip(buf);
const table = (name) => {
  const read = zip.get(name);
  if (!read) throw new Error(`${name} is missing from the feed.`);
  return parseCsv(read());
};
const warnings = [];

const info = table('feed_info.txt')[0] ?? {};
const agency = table('agency.txt')[0] ?? {};
const rawStops = table('stops.txt');
const rawRoutes = table('routes.txt');
const rawTrips = table('trips.txt');
const rawTimes = table('stop_times.txt');
const rawCalendar = table('calendar.txt');
const rawDates = zip.has('calendar_dates.txt') ? table('calendar_dates.txt') : [];

// Stops: sorted by name so indices are stable between builds.
const stopsSorted = [...rawStops].sort((a, b) => a.stop_name.localeCompare(b.stop_name));
const stopIdx = new Map(stopsSorted.map((s, i) => [s.stop_id, i]));
const stops = stopsSorted.map((s) => ({
  id: s.stop_id,
  name: s.stop_name,
  lat: Number(s.stop_lat),
  lon: Number(s.stop_lon),
  ...(s.stop_url ? { url: s.stop_url } : {}),
  served: false,
}));

// Routes
const routeIdx = new Map();
const routes = rawRoutes.map((r, i) => {
  routeIdx.set(r.route_id, i);
  const line = LINES[r.route_id];
  if (!line) warnings.push(`route "${r.route_id}" has no brand name in LINES; using the feed's long name`);
  return {
    id: r.route_id,
    name: line?.name ?? r.route_long_name.replace(/^Metrolink\s+/, ''),
    code: line?.code ?? r.route_short_name,
    color: `#${(r.route_color || '003D73').toUpperCase()}`,
    textColor: `#${(r.route_text_color || 'FFFFFF').toUpperCase()}`,
  };
});

// Arrow (the Redlands branch) is published inside the San Bernardino Line in this feed. Its shuttles never reach L.A.
// Union Station, while the few San Bernardino Line trains that run through to Redlands do. So: a trip that calls at a
// Redlands stop and does not reach Union Station is an Arrow train and gets its own route, the name riders know it by.
const redlands = new Set(stops.flatMap((s, i) => (s.name.startsWith('Redlands') ? [i] : [])));
const laus = stops.findIndex((s) => s.name === 'L.A. Union Station');
const ARROW = { id: 'Arrow', name: 'Arrow', code: 'Arrow', color: '#5C6B7A', textColor: '#FFFFFF' }; // brand: Arrow slate
let arrowIdx = -1;

// Stop times grouped by trip
const timesByTrip = new Map();
for (const t of rawTimes) {
  if (!stopIdx.has(t.stop_id)) {
    warnings.push(`stop_times references unknown stop ${t.stop_id}`);
    continue;
  }
  if (!timesByTrip.has(t.trip_id)) timesByTrip.set(t.trip_id, []);
  timesByTrip.get(t.trip_id).push(t);
}

// Services (only those used by a trip)
const usedServices = new Set(rawTrips.map((t) => t.service_id));
const serviceIdx = new Map();
const services = [];
for (const s of rawCalendar) {
  if (!usedServices.has(s.service_id)) continue;
  serviceIdx.set(s.service_id, services.length);
  services.push({
    id: s.service_id,
    days: DAY_KEYS.reduce((m, k, i) => (s[k] === '1' ? m | (1 << i) : m), 0),
    start: isoDate(s.start_date),
    end: isoDate(s.end_date),
    add: [],
    remove: [],
  });
}
for (const d of rawDates) {
  const i = serviceIdx.get(d.service_id);
  if (i === undefined) continue;
  (d.exception_type === '1' ? services[i].add : services[i].remove).push(isoDate(d.date));
}
for (const s of services) {
  s.add.sort();
  s.remove.sort();
}
for (const id of usedServices) if (!serviceIdx.has(id)) warnings.push(`service ${id} is used by trips but is not in calendar.txt`);

// Trips
let badOrder = 0;
const trips = [];
for (const t of rawTrips) {
  const rows = (timesByTrip.get(t.trip_id) ?? []).sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
  if (rows.length < 2 || !routeIdx.has(t.route_id) || !serviceIdx.has(t.service_id)) {
    warnings.push(`trip ${t.trip_id} skipped (stops ${rows.length}, route ${routeIdx.has(t.route_id)}, service ${serviceIdx.has(t.service_id)})`);
    continue;
  }
  const arr = rows.map((r) => secs(r.arrival_time));
  const dep = rows.map((r) => secs(r.departure_time));
  for (let i = 0; i < rows.length; i++) {
    if (dep[i] < arr[i] || (i && arr[i] < dep[i - 1])) badOrder++;
    stops[stopIdx.get(rows[i].stop_id)].served = true;
  }
  const idxs = rows.map((r) => stopIdx.get(r.stop_id));
  const isArrow = redlands.size > 0 && idxs.some((i) => redlands.has(i)) && !idxs.includes(laus);
  if (isArrow && arrowIdx < 0) {
    arrowIdx = routes.length;
    routes.push(ARROW);
  }
  trips.push({
    id: t.trip_id,
    train: t.trip_short_name || t.trip_id,
    route: isArrow ? arrowIdx : routeIdx.get(t.route_id),
    service: serviceIdx.get(t.service_id),
    headsign: t.trip_headsign,
    dir: Number(t.direction_id) || 0,
    stops: rows.map((r) => stopIdx.get(r.stop_id)),
    arr,
    dep,
  });
}
trips.sort((a, b) => a.dep[0] - b.dep[0] || a.train.localeCompare(b.train, undefined, { numeric: true }));
if (badOrder) warnings.push(`${badOrder} stop time(s) go backwards in time`);

const feed = {
  version: 1,
  meta: {
    source: 'Metrolink static GTFS (metrolinktrains.com/about/gtfs)',
    publisher: info.feed_publisher_name ?? agency.agency_name ?? 'Metrolink',
    feedVersion: info.feed_version ?? '',
    feedStart: info.feed_start_date ? isoDate(info.feed_start_date) : '',
    feedEnd: info.feed_end_date ? isoDate(info.feed_end_date) : '',
    builtOn: new Date().toISOString().slice(0, 10),
    timezone: agency.agency_timezone || 'America/Los_Angeles',
  },
  stops,
  routes,
  services,
  trips,
};

// ── Report ───────────────────────────────────────────────────────────────────────────────────────────────────────
const lastEnd = services.map((s) => s.end).sort().at(-1);
console.log(`Source        ${source}`);
console.log(`Feed          ${feed.meta.publisher} v${feed.meta.feedVersion}  ${feed.meta.feedStart} to ${feed.meta.feedEnd}  (${feed.meta.timezone})`);
console.log(`Stops         ${stops.length} (${stops.filter((s) => s.served).length} served by a train, ${stops.filter((s) => !s.served).length} not)`);
console.log(`Routes        ${routes.length}: ${routes.map((r) => `${r.code} ${r.color}`).join(', ')}`);
console.log(`Services      ${services.length}  (calendar runs to ${lastEnd})`);
console.log(`Trips         ${trips.length}  (${trips.reduce((n, t) => n + t.stops.length, 0)} stop times)`);
const unserved = stops.filter((s) => !s.served).map((s) => s.name);
if (unserved.length) console.log(`Not served    ${unserved.join(', ')}`);
if (lastEnd && lastEnd < new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)) warnings.push(`the calendar ends ${lastEnd}: the feed is about to expire`);
for (const w of warnings) console.log(`WARNING       ${w}`);

if (flag('check')) {
  console.log('\n--check: nothing written.');
} else {
  // One trip / stop per line keeps git diffs readable when Metrolink publishes a new schedule.
  const lines = (arr) => `[\n${arr.map((x) => JSON.stringify(x)).join(',\n')}\n]`;
  const json =
    `{\n"version":1,\n"meta":${JSON.stringify(feed.meta)},\n"stops":${lines(stops)},\n"routes":${lines(routes)},\n"services":${lines(services)},\n"trips":${lines(trips)}\n}\n`;
  JSON.parse(json); // never write a file that does not parse
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, json);
  console.log(`\nWrote ${OUT.replace(ROOT, '.')} (${(json.length / 1024).toFixed(0)} KB)`);
}
