/**
 * Rider session helpers: the cookies, their (de)serialisation and the sign-in link. Plain TypeScript with no imports,
 * so it runs in the browser, the server and `node --test`.
 *
 * Two cookies mark a signed-in rider. Both are readable by JavaScript on purpose (no HttpOnly): Optimizely Web targets
 * the audience "cookie ml_rider equals signed_in", and its snippet and the ODP tag run in the browser.
 *   ml_rider        signed_in           the flag the Optimizely audience reads
 *   ml_rider_first  Maria               first name, for the welcome copy only (never sent to Optimizely)
 * This is a demo session, not authentication: nothing here proves who the visitor is.
 */
export const RIDER_COOKIE = 'ml_rider';
export const RIDER_COOKIE_VALUE = 'signed_in';
export const RIDER_NAME_COOKIE = 'ml_rider_first';
/** Fired on `window` when the rider signs in or out in this tab, so components re-read the cookies. */
export const RIDER_EVENT = 'mtr-rider-change';
export const RIDER_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
export const SIGN_IN_PATH = '/sign-in';

export function parseCookies(header: string): Record<string, string> {
  const out: Record<string, string> = Object.create(null);
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const name = part.slice(0, i).trim();
    if (!name || name in out) continue; // the first cookie of a name wins, as in a browser
    const raw = part.slice(i + 1).trim();
    try {
      out[name] = decodeURIComponent(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
}

export function readRider(cookieHeader: string): { signedIn: boolean; firstName: string } {
  const c = parseCookies(cookieHeader);
  return { signedIn: c[RIDER_COOKIE] === RIDER_COOKIE_VALUE, firstName: c[RIDER_NAME_COOKIE] ?? '' };
}

const attrs = (maxAge: number, secure: boolean) => `; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure ? '; Secure' : ''}`;

/** One `document.cookie` assignment per cookie. */
export function serializeSignIn(firstName: string, secure: boolean): string[] {
  return [
    `${RIDER_COOKIE}=${RIDER_COOKIE_VALUE}${attrs(RIDER_MAX_AGE_SECONDS, secure)}`,
    `${RIDER_NAME_COOKIE}=${encodeURIComponent(firstName)}${attrs(RIDER_MAX_AGE_SECONDS, secure)}`,
  ];
}

export function serializeSignOut(secure: boolean): string[] {
  return [`${RIDER_COOKIE}=${attrs(0, secure)}`, `${RIDER_NAME_COOKIE}=${attrs(0, secure)}`];
}

/**
 * Only same-site paths are accepted as a place to return to after signing in (no open redirect). Anything else, and
 * the sign-in page itself, becomes `fallback`.
 */
export function sanitizeReturnTo(raw: string | null | undefined, fallback = '/'): string {
  // Only site paths ('/...'): a bare 'evil.com' would otherwise resolve as the relative path '/evil.com'.
  if (!raw || raw.length > 300 || !raw.startsWith('/')) return fallback;
  let url: URL;
  try {
    url = new URL(raw, 'http://rider.invalid');
  } catch {
    return fallback;
  }
  // "//evil.com", "/\evil.com", "https://evil.com" and "javascript:..." all resolve to another origin or none.
  if (url.origin !== 'http://rider.invalid' || !url.pathname.startsWith('/')) return fallback;
  if (url.pathname === SIGN_IN_PATH || url.pathname.startsWith(`${SIGN_IN_PATH}/`)) return fallback;
  return `${url.pathname}${url.search}${url.hash}`;
}

/** The sign-in link for a page: `/sign-in?returnTo=<this page>`. */
export function signInHref(base: string, currentPath?: string | null): string {
  const back = sanitizeReturnTo(currentPath ?? '/');
  return back === '/' ? base : `${base}?returnTo=${encodeURIComponent(back)}`;
}
