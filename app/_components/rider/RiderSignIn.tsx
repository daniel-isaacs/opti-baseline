'use client';

import { useState } from 'react';
import { DEMO_RIDER } from '@/lib/rider/persona';
import { signInRider, signOutRider, useRider } from '@/lib/rider/session';

/**
 * Mock rider sign-in (demo only). One click signs in the sample rider: it sets the rider cookies, sends the ODP
 * identify + login calls (lib/rider/odp.ts) and returns to the page the rider came from. The Optimizely Web campaign
 * "Existing riders" targets the cookie, so the home page hero changes on the way back.
 */
export default function RiderSignIn({ returnTo }: { returnTo: string }) {
  const { signedIn, firstName } = useRider();
  const [busy, setBusy] = useState(false);
  const rider = DEMO_RIDER;

  const signIn = () => {
    setBusy(true);
    signInRider(rider);
    // A full page load, not router.push: Optimizely Web evaluates the cookie audience when the page loads, so the
    // home page must be loaded fresh to get the personalized hero. The short pause lets the queued ODP calls leave.
    window.setTimeout(() => window.location.assign(returnTo), 400);
  };

  return (
    <main className="bg-ml-mist py-14 lg:py-24">
      <div className="ml-container">
        <div className="mx-auto flex max-w-[560px] flex-col gap-6 rounded-[24px] bg-white p-6 shadow-ml-card sm:p-10">
          <span className="ml-tag">Rider account</span>
          <h1 className="ml-h2 m-0">{signedIn ? `You\u2019re signed in, ${firstName || 'rider'}.` : 'Welcome back.'}</h1>
          <p className="m-0 text-base font-medium leading-6 text-ml-ink">
            {signedIn ? 'Your trips, tickets and SoCal Explorer points are one tap away.' : 'Sign in to see your trips, tickets and SoCal Explorer points.'}
          </p>

          <div className="flex items-center gap-4 rounded-2xl border border-ml-line bg-ml-mist p-4">
            <span aria-hidden="true" className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-ml-navy text-lg font-extrabold text-white">
              {rider.firstName.slice(0, 1)}
              {rider.lastName.slice(0, 1)}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-base font-extrabold text-ml-navy">
                {rider.firstName} {rider.lastName}
              </span>
              <span className="truncate text-sm font-medium text-ml-ink">{rider.email}</span>
              <span className="text-sm font-medium text-ml-muted">{rider.tagline}</span>
            </span>
          </div>

          {signedIn ? (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => window.location.assign(returnTo)} className="ml-btn ml-btn-primary">
                Continue
              </button>
              <button type="button" onClick={signOutRider} className="ml-btn ml-btn-outline">
                Sign out
              </button>
            </div>
          ) : (
            <button type="button" onClick={signIn} disabled={busy} className="ml-btn ml-btn-primary w-full disabled:opacity-70">
              {busy ? 'Signing you in\u2026' : `Sign in as ${rider.firstName}`}
            </button>
          )}

          <p className="m-0 text-sm font-medium leading-5 text-ml-muted">
            Demo sign-in: no password needed. It signs you in as a sample rider so you can see the site the way a returning rider does.
          </p>
        </div>
      </div>
    </main>
  );
}
