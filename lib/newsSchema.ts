/**
 * Structured data (schema.org JSON-LD) for a Metrolink news story, built from the story's own fields: a NewsArticle
 * and a BreadcrumbList. It is generated every time the page is rendered, so it can never drift from what the page says
 * (compare the experience pages, where the Page Schema field is written once per page).
 *
 * Pure function with no imports, so it is easy to unit test (scripts/metrolink/news/newsSchema.test.mjs). The caller
 * supplies the site origin: only the route knows the host the page is being served on.
 */

export type NewsSchemaInput = {
  /** The site address, e.g. "https://mlt-demo-2.vercel.app" (no trailing slash needed). */
  origin: string;
  /** The story's path on the site, e.g. "/news/free-ride-day/". */
  path: string;
  headline: string;
  description?: string | null;
  /** Photo address. Relative paths are resolved against the origin. */
  image?: string | null;
  /** ISO date-times. */
  published?: string | null;
  updated?: string | null;
  author?: string | null;
  /** Category label, e.g. "Service updates". */
  section?: string | null;
  /** Display names of the lines the story is about. */
  lines?: string[];
  locale?: string | null;
};

type Json = Record<string, unknown>;

function absolute(url: string, origin: string): string {
  try {
    return new URL(url, `${origin.replace(/\/+$/, '')}/`).toString();
  } catch {
    return url;
  }
}

/** One level up: "/news/story/" gives "/news/". */
function up(path: string): string {
  const parts = path.split('/').filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join('/')}/` : '/';
}

/** A byline that names a team or the agency is an Organization; anything else (a person's name) is a Person. */
const ORGANIZATION_NAME = /\b(metrolink|media relations|communications|public affairs|newsroom|team|authority|staff|department|office|rail)\b/i;

/** The path part of an address or path ("https://host/news/x/" and "/news/x/" both give "/news/x/"). */
function pathOf(path: string, origin: string): string {
  try {
    return new URL(path, `${origin.replace(/\/+$/, '')}/`).pathname;
  } catch {
    return path;
  }
}

export function buildNewsSchema(input: NewsSchemaInput): Json[] {
  const { origin } = input;
  const path = pathOf(input.path, origin);
  const url = absolute(path, origin);
  const newsPath = up(path);
  const homePath = up(newsPath);
  const author = (input.author ?? '').trim() || 'Metrolink Media Relations';
  const keywords = [input.section, ...(input.lines ?? [])].filter((k): k is string => Boolean(k));

  const article: Json = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: input.headline,
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: [absolute(input.image, origin)] } : {}),
    ...(input.published ? { datePublished: input.published } : {}),
    // Google asks for dateModified; a story that was never changed was last modified when it was published.
    ...((input.updated || input.published) ? { dateModified: input.updated || input.published } : {}),
    author: { '@type': ORGANIZATION_NAME.test(author) ? 'Organization' : 'Person', name: author },
    publisher: {
      '@type': 'Organization',
      name: 'Metrolink',
      legalName: 'Southern California Regional Rail Authority',
      url: absolute('/', origin),
      logo: { '@type': 'ImageObject', url: absolute('/metrolink-logo.svg', origin) },
    },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
    ...(input.lines?.length ? { about: input.lines.map((name) => ({ '@type': 'Thing', name })) } : {}),
    inLanguage: input.locale || 'en',
    isAccessibleForFree: true,
  };

  const breadcrumbs: Json = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absolute(homePath, origin) },
      { '@type': 'ListItem', position: 2, name: 'News', item: absolute(newsPath, origin) },
      { '@type': 'ListItem', position: 3, name: input.headline, item: url },
    ],
  };

  return [article, breadcrumbs];
}
