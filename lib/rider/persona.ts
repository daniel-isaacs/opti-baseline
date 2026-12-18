/**
 * The demo rider behind the mock sign-in.
 *
 * These values MUST match the profile row in docs/odp/odp_customers-metrolink.csv (same email above all): the ODP
 * login event sent at sign-in is matched to that profile by email, and the imported journey history
 * (docs/odp/odp_events-metrolink.csv) hangs off the same profile. lib/rider/__tests__ checks both files.
 * The person is invented; the 555 phone number and the address are placeholders.
 */
export type DemoRider = {
  email: string;
  firstName: string;
  lastName: string;
  /** Digits only: 1 + 10 digits (the ODP profile CSV format). */
  phone: string;
  street1: string;
  city: string;
  state: string;
  zip: string;
  /** One line under the name on the sign-in page. */
  tagline: string;
};

export const DEMO_RIDER: DemoRider = {
  email: 'maria.delgado.rides@gmail.com',
  firstName: 'Maria',
  lastName: 'Delgado',
  phone: '17145550142',
  street1: '418 E Wilshire Ave, Apt 3',
  city: 'Fullerton',
  state: 'California',
  zip: '92832',
  tagline: 'Weekday commuter \u00b7 Fullerton to L.A. Union Station',
};
