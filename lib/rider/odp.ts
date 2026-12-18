import type { DemoRider } from './persona.ts';

/**
 * The two ODP web SDK calls made when the demo rider signs in. See
 * https://docs.optimizely.com/data-platform/docs/websdk-customers and .../websdk-events.
 *
 *  1. zaius.customer(identifiers, attributes): ties this browser's anonymous visitor id (vuid) to the rider's email and
 *     updates the profile fields. That is how the pageviews from before the sign-in join the profile.
 *  2. zaius.event('account', { action: 'login' }): the same account/login event that is in the imported journey
 *     history, so a "logged in during the last 28 days" audience counts this sign-in too. The email travels with the
 *     event so it is attributed to the profile even if the customer call is processed second.
 *
 * ODP is the right place for this personal data. It must NOT go to Optimizely Web (its terms prohibit PII): the web
 * campaign only reads the ml_rider cookie.
 *
 * Before the ODP tag has loaded, `window.zaius` is already a queue that replays these calls; when ODP is not
 * configured at all (no NEXT_PUBLIC_ODP_TRACKER_ID) it is undefined and nothing is sent.
 */
export type OdpClient = {
  customer: (identifiers: Record<string, string>, attributes?: Record<string, string>) => unknown;
  event: (type: string, data?: Record<string, unknown>) => unknown;
};

/** Returns whether the calls were made. */
export function identifyInOdp(odp: OdpClient | undefined, rider: DemoRider): boolean {
  if (!odp) return false;
  odp.customer(
    { email: rider.email },
    {
      first_name: rider.firstName,
      last_name: rider.lastName,
      phone: rider.phone,
      street1: rider.street1,
      city: rider.city,
      state: rider.state,
      zip: rider.zip,
    },
  );
  odp.event('account', { action: 'login', email: rider.email });
  return true;
}
