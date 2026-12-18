/**
 * Site config: the single place to rebrand the non-colour chrome for a demo.
 * Colours live in app/globals.css (the `@theme` token block); everything else
 * (site name, logo, header links, footer columns, legal copy) lives here.
 * The primary nav itself comes from the CMS content tree (lib/navTree.ts).
 *
 * This branch: Metrolink Trains (Southern California Regional Rail Authority),
 * modelled on the Metrolink website concept mockups v2; links that have no page in
 * this demo point at metrolinktrains.com.
 */

export type NavLink = { label: string; href: string; external?: boolean };
export type FooterColumn = { heading: string; links: NavLink[] };
export type SocialLink = { label: string; href: string };
export type ContactCard = { label: string; number: string; note: string; href: string };

const ML = 'https://metrolinktrains.com';

export const siteConfig = {
  /** Used for the document <title> suffix and the logo alt text. */
  name: 'Metrolink',
  /** Default browser-tab title (per-page titles override via CMS SEO settings). */
  title: 'Metrolink Trains | Six counties. None of the traffic.',
  /** Default meta description. */
  description:
    'Metrolink trains connect six Southern California counties, from Lancaster to Oceanside and Ventura to Redlands. Plan a trip, buy tickets and find your next day out.',

  /** Header / footer logos (assets in /public). */
  logoSrc: '/metrolink-logo.svg',
  logoWhiteSrc: '/metrolink-logo-white.svg',
  logoAlt: 'Metrolink',

  /** Utility row (right-aligned, above the logo row). */
  utilityLinks: [
    { label: 'News', href: '/news/' },
    { label: 'Board Agendas', href: `${ML}/about/board-meetings/agendas-documents/`, external: true },
    { label: 'Get the App', href: `${ML}/ticketsOverview/where-to-buy/mobile-app/`, external: true },
  ] satisfies NavLink[],
  /** Icon links in the utility row. */
  schedulesLink: { label: 'Schedules', href: '/plan-a-trip/schedules/' } satisfies NavLink,
  alertsLink: { label: 'Alerts', href: '/plan-a-trip/train-status/' } satisfies NavLink,
  rewardsLink: { label: 'Rewards', href: 'https://socalexplorer.metrolinktrains.com/', external: true } satisfies NavLink,
  /** Mock rider sign-in (app/[locale]/sign-in, lib/rider). The real ticket account is at https://tickets.metrolinktrains.com/. */
  signInLink: { label: 'Sign in', href: '/sign-in' } satisfies NavLink,

  /** Audience tabs beside the logo. The first one is "this site" (active). */
  audienceTabs: [
    { label: 'Riders', href: '/' },
    { label: 'About', href: '/about/' },
    { label: 'Partners', href: `${ML}/corporate-partners/corporate-partner-program/`, external: true },
  ] satisfies NavLink[],

  /** Header search: submits to the live Metrolink site search. */
  search: { action: `${ML}/search/`, param: 'q', placeholder: 'Search Metrolink' },

  /**
   * Primary navigation (navy bar) is built from the CMS content tree (lib/navTree.ts):
   * the start page's child pages. Pages listed here are kept out of it (About is reached
   * from the audience tabs and the footer, as in the mockup; News from the utility row and the footer).
   */
  mainNavExclude: ['/about/', '/news/'],
  /** Label for the start page (the CMS names it after the site). */
  homeNavLabel: 'Home',
  /** Metrolink's nav has no "Home" item: the logo links home. */
  showHomeInNav: false,
  /** Links that are not CMS pages, appended after the tree. */
  mainNavExtraLinks: [] as NavLink[],

  /** Footer. */
  footerTagline: { line1: 'Moving SoCal forward,', line2: 'one ride at a time.' },
  contactCards: [
    { label: 'Customer support', number: '800-371-5465', note: 'Call or text · 7 days a week', href: 'tel:8003715465' },
    { label: 'Safety & security', number: '866-640-5190', note: 'Call or text, anytime', href: 'tel:8666405190' },
  ] satisfies ContactCard[],
  footerColumns: [
    {
      heading: 'Plan a trip',
      links: [
        { label: 'Trip planner', href: '/plan-a-trip/' },
        { label: 'Schedules', href: '/plan-a-trip/schedules/' },
        { label: 'System map', href: `${ML}/rider-info/general-info/maps/`, external: true },
        { label: 'Find a station', href: '/plan-a-trip/stations/' },
        { label: 'Airport connections', href: `${ML}/rider-info/general-info/transit-connections/`, external: true },
        { label: 'Get to school', href: '/tickets/discounts/' },
      ],
    },
    {
      heading: 'Tickets',
      links: [
        { label: 'Ticket types', href: '/tickets/tickets-fares/' },
        { label: 'Discounts', href: '/tickets/discounts/' },
        { label: 'Free rides', href: `${ML}/ticketsOverview/discounts/current-promotions/`, external: true },
        { label: 'Buy tickets', href: '/tickets/where-to-buy/' },
        { label: 'Group trips', href: `${ML}/ticketsOverview/discounts/group-discounts/`, external: true },
        { label: 'Refunds', href: '/support/' },
      ],
    },
    {
      heading: 'How to ride',
      links: [
        { label: 'First ride guide', href: '/how-to-ride/' },
        { label: 'Boarding', href: '/how-to-ride/' },
        { label: 'On the train', href: `${ML}/rider-info/onboard-policies/whats-allowed-onboard/`, external: true },
        { label: 'Free transfers', href: `${ML}/rider-info/general-info/transit-connections/`, external: true },
        { label: 'Parking', href: `${ML}/rider-info/general-info/parking-at-train-stations/`, external: true },
        { label: 'Accessible trips', href: `${ML}/rider-info/general-info/accessibility-ada/`, external: true },
      ],
    },
    {
      heading: 'Destinations',
      links: [
        { label: 'Day trip ideas', href: '/destinations/' },
        { label: 'Events', href: '/destinations/' },
        { label: 'Family', href: '/destinations/' },
        { label: 'Outdoors', href: '/destinations/itineraries/' },
        { label: 'Food & drink', href: '/destinations/itineraries/' },
        { label: 'By county', href: '/destinations/all-counties/' },
      ],
    },
    {
      heading: 'Help & safety',
      links: [
        { label: 'Customer support', href: '/support/' },
        { label: 'Our Rider Promise', href: '/support/' },
        { label: 'Delays & cancellations', href: '/plan-a-trip/train-status/' },
        { label: 'Lost & found', href: '/support/' },
        { label: 'Report an incident', href: '/stay-safe/' },
        { label: 'FAQs', href: '/support/' },
      ],
    },
    {
      heading: 'About Metrolink',
      links: [
        { label: 'About us', href: '/about/agency/' },
        { label: 'Board agendas', href: `${ML}/about/board-meetings/agendas-documents/`, external: true },
        { label: 'News', href: '/news/' },
        { label: 'Careers', href: '/about/careers/' },
        { label: 'Doing business', href: `${ML}/doing-business`, external: true },
        { label: 'Partners', href: `${ML}/corporate-partners/corporate-partner-program/`, external: true },
      ],
    },
  ] satisfies FooterColumn[],
  appPromo: {
    heading: 'Get the Metrolink app',
    body: 'Buy tickets, track your train and earn SoCal Explorer points.',
    links: [
      { label: 'App Store', href: 'https://itunes.apple.com/us/app/metrolink/id1083843914?mt=8', external: true },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.justride.metrolink', external: true },
    ] satisfies NavLink[],
  },
  footerLegal: `© ${2026} Southern California Regional Rail Authority`,
  footerLegalLinks: [
    { label: 'Accessibility', href: `${ML}/rider-info/general-info/accessibility-ada/`, external: true },
    { label: 'Privacy', href: `${ML}/privacy-policy/`, external: true },
    { label: 'Title VI', href: `${ML}/rider-info/general-info/civil-rights/`, external: true },
    { label: 'Terms of use', href: `${ML}/terms-of-use/`, external: true },
    { label: 'Site map', href: '/support/' },
  ] satisfies NavLink[],
  social: [
    { label: 'Instagram', href: 'https://instagram.com/metrolink' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@metrolink' },
    { label: 'Facebook', href: 'https://facebook.com/Metrolink' },
    { label: 'X', href: 'https://twitter.com/Metrolink' },
    { label: 'YouTube', href: 'https://youtube.com/metrolinkmatters' },
    { label: 'LinkedIn', href: 'https://linkedin.com/company/metrolink' },
  ] satisfies SocialLink[],
} as const;

export type SiteConfig = typeof siteConfig;
