import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  RIDER_COOKIE,
  RIDER_COOKIE_VALUE,
  RIDER_NAME_COOKIE,
  parseCookies,
  readRider,
  sanitizeReturnTo,
  serializeSignIn,
  serializeSignOut,
  signInHref,
} from '../cookies.ts';
import { identifyInOdp, type OdpClient } from '../odp.ts';
import { DEMO_RIDER } from '../persona.ts';

// ── Cookies ──────────────────────────────────────────────────────────────────────────────────────────────────────
test('readRider: signed in, signed out, and the first name', () => {
  assert.deepEqual(readRider('ml_rider=signed_in; ml_rider_first=Maria; other=1'), { signedIn: true, firstName: 'Maria' });
  assert.deepEqual(readRider('ml_rider=signed_in'), { signedIn: true, firstName: '' });
  assert.deepEqual(readRider(''), { signedIn: false, firstName: '' });
  assert.deepEqual(readRider('ml_rider=yes'), { signedIn: false, firstName: '' }); // only the exact flag counts
  assert.deepEqual(readRider('x=ml_rider=signed_in'), { signedIn: false, firstName: '' }); // not a substring match
});

test('parseCookies: decoding, bad encoding, duplicates', () => {
  assert.equal(parseCookies('n=Mar%C3%ADa')['n'], 'Mar\u00eda');
  assert.equal(parseCookies('n=%E0%A4%A')['n'], '%E0%A4%A'); // malformed escape: kept as is, no throw
  assert.equal(parseCookies('n=first; n=second')['n'], 'first'); // the first one wins, as in a browser
  assert.equal(parseCookies('novalue; a=1')['a'], '1');
  assert.equal(parseCookies('__proto__=x')['__proto__'], 'x'); // a plain value, not the prototype
  assert.equal(({} as Record<string, string>)['x'], undefined);
});

test('sign-in cookies are readable by JavaScript (the Optimizely audience and snippet need that)', () => {
  const [flag, name] = serializeSignIn('Mar\u00eda', false);
  assert.equal(flag, 'ml_rider=signed_in; Path=/; Max-Age=604800; SameSite=Lax');
  assert.ok(name.startsWith('ml_rider_first=Mar%C3%ADa;'));
  for (const c of [flag, name]) assert.ok(!/httponly/i.test(c), `${c} must not be HttpOnly`);
  assert.ok(serializeSignIn('Maria', true).every((c) => c.endsWith('; Secure')), 'Secure on https');
  assert.ok(serializeSignIn('Maria', false).every((c) => !c.includes('Secure')), 'no Secure on http (localhost)');
  assert.equal(RIDER_COOKIE, 'ml_rider');
  assert.equal(RIDER_COOKIE_VALUE, 'signed_in');
  assert.equal(RIDER_NAME_COOKIE, 'ml_rider_first');
});

test('sign-out expires both cookies on the same path they were set on', () => {
  const cookies = serializeSignOut(true);
  assert.equal(cookies.length, 2);
  for (const c of cookies) assert.ok(c.includes('; Path=/;') && c.includes('Max-Age=0'), c);
});

// ── Return-to (no open redirect) ─────────────────────────────────────────────────────────────────────────────────
test('sanitizeReturnTo keeps same-site paths and drops everything else', () => {
  assert.equal(sanitizeReturnTo('/'), '/');
  assert.equal(sanitizeReturnTo('/tickets/'), '/tickets/');
  assert.equal(sanitizeReturnTo('/plan-a-trip/schedules?origin=Fullerton&x=1#top'), '/plan-a-trip/schedules?origin=Fullerton&x=1#top');
  for (const bad of ['//evil.com', '/\\evil.com', '\\\\evil.com', 'https://evil.com/x', 'http://evil.com', 'javascript:alert(1)', 'data:text/html,hi', '/\t/evil.com', '/\n/evil.com', '///evil.com', 'evil.com', '']) {
    assert.equal(sanitizeReturnTo(bad), '/', JSON.stringify(bad));
  }
  assert.equal(sanitizeReturnTo(undefined), '/');
  assert.equal(sanitizeReturnTo(null), '/');
  assert.equal(sanitizeReturnTo('/' + 'a'.repeat(400)), '/'); // absurdly long
  assert.equal(sanitizeReturnTo('/tickets/', '/home'), '/tickets/');
  assert.equal(sanitizeReturnTo('//evil.com', '/home'), '/home'); // custom fallback
});

test('sanitizeReturnTo never sends the rider back to the sign-in page', () => {
  assert.equal(sanitizeReturnTo('/sign-in'), '/');
  assert.equal(sanitizeReturnTo('/sign-in/?returnTo=%2F'), '/');
  assert.equal(sanitizeReturnTo('/sign-in-help'), '/sign-in-help'); // a different page that merely starts the same
});

test('signInHref carries the current page, except for the home page and the sign-in page', () => {
  assert.equal(signInHref('/sign-in', '/'), '/sign-in');
  assert.equal(signInHref('/sign-in', null), '/sign-in');
  assert.equal(signInHref('/sign-in', '/tickets/'), '/sign-in?returnTo=%2Ftickets%2F');
  assert.equal(signInHref('/sign-in', '/sign-in'), '/sign-in');
  assert.equal(signInHref('/sign-in', '//evil.com'), '/sign-in');
});

// ── ODP calls ────────────────────────────────────────────────────────────────────────────────────────────────────
test('sign-in sends the ODP identify call, then the account/login event', () => {
  const calls: unknown[][] = [];
  const odp: OdpClient = {
    customer: (...args) => calls.push(['customer', ...args]),
    event: (...args) => calls.push(['event', ...args]),
  };
  assert.equal(identifyInOdp(odp, DEMO_RIDER), true);
  assert.deepEqual(calls, [
    [
      'customer',
      { email: 'maria.delgado.rides@gmail.com' },
      { first_name: 'Maria', last_name: 'Delgado', phone: '17145550142', street1: '418 E Wilshire Ave, Apt 3', city: 'Fullerton', state: 'California', zip: '92832' },
    ],
    ['event', 'account', { action: 'login', email: 'maria.delgado.rides@gmail.com' }],
  ]);
});

test('without an ODP client (tag not configured) nothing is sent and sign-in still works', () => {
  assert.equal(identifyInOdp(undefined, DEMO_RIDER), false);
});

test('only standard ODP profile fields are sent (no tagline, nothing invented)', () => {
  let attributes: Record<string, string> = {};
  identifyInOdp({ customer: (_i, a) => void (attributes = a ?? {}), event: () => undefined }, DEMO_RIDER);
  assert.deepEqual(Object.keys(attributes).sort(), ['city', 'first_name', 'last_name', 'phone', 'state', 'street1', 'zip']);
});

// ── The demo rider and the ODP demo data stay in step ─────────────────────────────────────────────────────────────
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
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
  return rows;
}

const root = process.env.MTR_ROOT;
const csv = (name: string) => (root ? join(root, 'docs', 'odp', name) : '');
const PROFILE = csv('odp_customers-metrolink.csv');
const EVENTS = csv('odp_events-metrolink.csv');
const haveData = Boolean(root && existsSync(PROFILE) && existsSync(EVENTS));

test('docs/odp profile CSV is the demo rider', { skip: !haveData && 'docs/odp CSV files not present' }, () => {
  const [header, ...rows] = parseCsv(readFileSync(PROFILE, 'utf8'));
  assert.deepEqual(header, ['first_name', 'last_name', 'email', 'phone', 'city', 'state', 'zip', 'street1']);
  assert.equal(rows.length, 1);
  const p = Object.fromEntries(header.map((h, i) => [h, rows[0][i]]));
  assert.equal(p.email, DEMO_RIDER.email);
  assert.equal(p.first_name, DEMO_RIDER.firstName);
  assert.equal(p.last_name, DEMO_RIDER.lastName);
  assert.equal(p.phone, DEMO_RIDER.phone);
  assert.match(p.phone, /^1\d{10}$/);
  assert.equal(p.city, DEMO_RIDER.city);
  assert.equal(p.state, DEMO_RIDER.state);
  assert.equal(p.zip, DEMO_RIDER.zip);
  assert.equal(p.street1, DEMO_RIDER.street1);
});

test('docs/odp events CSV belongs to the demo rider and is well formed', { skip: !haveData && 'docs/odp CSV files not present' }, () => {
  const [header, ...rows] = parseCsv(readFileSync(EVENTS, 'utf8'));
  assert.deepEqual(header, ['type', 'action', 'hostname', 'page', 'title', 'search_term', 'campaign', 'search_clicked_content', 'value', 'ts', 'email']);
  assert.ok(rows.length >= 40, `${rows.length} events`);
  const ix = Object.fromEntries(header.map((h, i) => [h, i]));
  const now = Date.now();
  let last = '';
  for (const r of rows) {
    assert.equal(r.length, header.length, r.join(','));
    assert.equal(r[ix.email], DEMO_RIDER.email, 'every row carries the rider email');
    assert.match(r[ix.ts], /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    assert.ok(Date.parse(r[ix.ts]) < now, `${r[ix.ts]} is in the past`);
    assert.ok(r[ix.ts] >= last, `${r[ix.ts]} is in order`);
    last = r[ix.ts];
    assert.ok(!/^https?:/.test(r[ix.hostname]) && !r[ix.hostname].includes('/'), `hostname only: ${r[ix.hostname]}`);
    assert.ok(r[ix.page] === '' || r[ix.page].startsWith('/'), `path only: ${r[ix.page]}`);
  }
  const has = (type: string, action: string) => rows.some((r) => r[ix.type] === type && r[ix.action] === action);
  assert.ok(has('account', 'login'), 'login events (what the "existing rider" audience counts)');
  assert.ok(has('email', 'sent') && has('email', 'open') && has('email', 'click'));
  assert.ok(has('navigation', 'search') && has('search', 'click') && has('search', 'no_results'));
  assert.ok(has('technical_document', 'download'));
  assert.ok(rows.some((r) => r[ix.type] === 'web_form' && r[ix.action] === 'submission' && Number(r[ix.value]) > 0));
  const hosts = new Set(rows.map((r) => r[ix.hostname]));
  for (const h of ['metrolinktrains.com', 'tickets.metrolinktrains.com', 'socalexplorer.metrolinktrains.com']) assert.ok(hosts.has(h), h);
});
