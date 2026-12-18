import { useSyncExternalStore } from 'react';
import { DEMO_RIDER, type DemoRider } from './persona.ts';
import { RIDER_EVENT, readRider, serializeSignIn, serializeSignOut } from './cookies.ts';
import { identifyInOdp, type OdpClient } from './odp.ts';

/**
 * Browser-side rider session for the mock sign-in: a hook to read it and the two actions.
 * React only (no next/* imports), so cms/ client files can use it and the Optimizely CLI can still bundle them.
 */
const subscribe = (notify: () => void) => {
  window.addEventListener(RIDER_EVENT, notify); // sign in / out in this tab
  window.addEventListener('focus', notify); // ... or in another tab
  document.addEventListener('visibilitychange', notify);
  return () => {
    window.removeEventListener(RIDER_EVENT, notify);
    window.removeEventListener('focus', notify);
    document.removeEventListener('visibilitychange', notify);
  };
};

// A primitive snapshot, so React sees "no change" between reads. '' = signed out, "in:Maria" = signed in.
const snapshot = () => {
  const r = readRider(document.cookie);
  return r.signedIn ? `in:${r.firstName}` : '';
};

/** Signed out on the server and during hydration, then the real state (no mismatch, no extra render pass). */
export function useRider(): { signedIn: boolean; firstName: string } {
  const s = useSyncExternalStore(subscribe, snapshot, () => '');
  return s ? { signedIn: true, firstName: s.slice(3) } : { signedIn: false, firstName: '' };
}

const isSecure = () => window.location.protocol === 'https:';

/** Sets the cookies, identifies the rider in ODP and tells the page. `odp` says whether the ODP calls were made. */
export function signInRider(rider: DemoRider = DEMO_RIDER): { odp: boolean } {
  for (const cookie of serializeSignIn(rider.firstName, isSecure())) document.cookie = cookie;
  const odp = identifyInOdp((window as unknown as { zaius?: OdpClient }).zaius, rider);
  window.dispatchEvent(new Event(RIDER_EVENT));
  return { odp };
}

/** Clears the cookies and reloads, so the page is rebuilt as the default (signed-out) experience. */
export function signOutRider(): void {
  for (const cookie of serializeSignOut(isSecure())) document.cookie = cookie;
  window.location.reload();
}
