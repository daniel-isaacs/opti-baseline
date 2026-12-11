/**
 * Metrolink News: the fixed vocabularies, the card shape and the date format, shared by the article page type
 * (MtrNewsArticle), the news feed block (MtrNewsFeed), the page <head> code (lib/seoMetadata.ts) and the structured
 * data code (lib/newsSchema.ts).
 *
 * Plain .ts with NO imports on purpose: it is safe to load from a client component, from the CMS CLI bundle
 * (cms:align rule L3) and from a unit test.
 */

export type NewsOption = { value: string; displayName: string };

/** News categories. The value is stored on the article and used for the feed filter and the structured data. */
export const NEWS_CATEGORIES: NewsOption[] = [
  { value: 'service-updates', displayName: 'Service updates' },
  { value: 'tickets-fares', displayName: 'Tickets and fares' },
  { value: 'safety', displayName: 'Safety' },
  { value: 'events', displayName: 'Events and promotions' },
  { value: 'explore', displayName: 'Explore SoCal' },
  { value: 'agency', displayName: 'Agency news' },
];

/** Metrolink lines an article can be about. Values match the colour keys in mtrShared.LINE_COLORS. */
export const NEWS_LINES: NewsOption[] = [
  { value: 'av', displayName: 'Antelope Valley Line' },
  { value: 'vc', displayName: 'Ventura County Line' },
  { value: 'oc', displayName: 'Orange County Line' },
  { value: 'riv', displayName: 'Riverside Line' },
  { value: 'sb', displayName: 'San Bernardino Line' },
  { value: 'pv', displayName: '91/Perris Valley Line' },
  { value: 'ieoc', displayName: 'Inland Empire-Orange County Line' },
  { value: 'arrow', displayName: 'Arrow' },
];

const label = (list: NewsOption[], value: string | null | undefined): string | null => list.find((o) => o.value === value)?.displayName ?? null;

export const categoryLabel = (value: string | null | undefined): string | null => label(NEWS_CATEGORIES, value);
export const lineLabel = (value: string | null | undefined): string | null => label(NEWS_LINES, value);

/** An article as the list views (feed block, related stories) need it. Plain data, so it can cross into a client component. */
export type NewsCard = {
  key: string;
  /** Path of the article page on this site. */
  href: string;
  headline: string;
  summary: string;
  category: string | null;
  categoryLabel: string | null;
  /** ISO date-time the article was published (editor-set). */
  date: string | null;
  /** "November 12, 2026", written in Metrolink's time zone. */
  dateLabel: string | null;
  image: string | null;
  imageAlt: string;
  featured: boolean;
  lines: string[];
};

/** Metrolink is a Southern California agency: dates are shown in Pacific time whatever the server's zone is. */
const NEWS_TIME_ZONE = 'America/Los_Angeles';

/** "November 12, 2026" (empty for a missing or unreadable date). */
export function formatNewsDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: NEWS_TIME_ZONE }).format(d);
}

/** The path one level up: "/news/some-story/" gives "/news/". */
export function parentPath(path: string | null | undefined): string {
  const parts = (path ?? '').split('/').filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join('/')}/` : '/';
}
