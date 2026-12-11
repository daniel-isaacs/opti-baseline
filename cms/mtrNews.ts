import { getClient } from '@optimizely/cms-sdk';
import { imageSrc, type MtrImageRef, type MtrUrl } from './mtrShared';
import { categoryLabel, formatNewsDate, type NewsCard } from './mtrNewsConfig';

/**
 * Reads Metrolink News articles from Optimizely Graph for the list views (the News Feed block and the related
 * stories under an article). Newest first, published only.
 *
 * Scoping: MtrNewsArticle exists only on this site (the reference Metrolink site uses Met* types on the same CMS),
 * so asking Graph for that type already means "this site's articles". Graph rejects a limit above 100.
 *
 * Plain .ts (not .tsx): the CMS push glob only scans cms/**\/*.tsx, and this file defines no content type.
 */

type RawArticle = {
  _metadata?: { key?: string | null; displayName?: string | null; locale?: string | null; url?: MtrUrl } | null;
  Headline?: string | null;
  Summary?: string | null;
  Category?: string | null;
  PublishDate?: string | null;
  Featured?: boolean | null;
  Lines?: string[] | null;
  HeroImage?: MtrImageRef;
  HeroImageAlt?: string | null;
};

const FIELDS = /* GraphQL */ `
  _metadata { key displayName locale url { default } }
  Headline
  Summary
  Category
  PublishDate
  Featured
  Lines
  HeroImage { url { default } }
  HeroImageAlt
`;

/** The Graph article as a list card. Null when it has no address (it cannot be linked to). */
export function toNewsCard(a: RawArticle): NewsCard | null {
  const key = a._metadata?.key;
  const href = a._metadata?.url?.default;
  if (!key || !href) return null;
  const headline = (a.Headline ?? a._metadata?.displayName ?? '').trim();
  if (!headline) return null;
  return {
    key,
    href,
    headline,
    summary: (a.Summary ?? '').trim(),
    category: a.Category ?? null,
    categoryLabel: categoryLabel(a.Category),
    date: a.PublishDate ?? null,
    dateLabel: formatNewsDate(a.PublishDate),
    image: imageSrc(a.HeroImage),
    imageAlt: (a.HeroImageAlt ?? '').trim(),
    featured: Boolean(a.Featured),
    lines: a.Lines ?? [],
  };
}

type Options = {
  /** How many articles (1 to 50). Default 9. */
  limit?: number;
  /** Only this category (a NEWS_CATEGORIES value). */
  category?: string | null;
  /** Locale of the page showing the list. */
  locale?: string | null;
  /** Leave this article out (the one being read). */
  excludeKey?: string | null;
};

async function query(limit: number, category: string | null | undefined, locale: string): Promise<NewsCard[]> {
  const where = `_metadata: { status: { eq: "Published" }, locale: { in: $locale } }${category ? ', Category: { eq: $category }' : ''}`;
  const q = /* GraphQL */ `
    query MtrNewsList($limit: Int, $locale: [String]${category ? ', $category: String' : ''}) {
      MtrNewsArticle(where: { ${where} }, orderBy: { PublishDate: DESC }, limit: $limit) {
        items { ${FIELDS} }
      }
    }
  `;
  const data = (await getClient().request(q, { limit, locale: [locale], ...(category ? { category } : {}) })) as
    | { MtrNewsArticle?: { items?: RawArticle[] } }
    | undefined;
  return (data?.MtrNewsArticle?.items ?? []).map(toNewsCard).filter((c): c is NewsCard => c !== null);
}

/** Published news articles, newest first. Never throws: if Graph is unavailable the list is simply empty. */
export async function fetchNewsArticles(opts: Options = {}): Promise<NewsCard[]> {
  const limit = Math.min(50, Math.max(1, Math.floor(opts.limit ?? 9)));
  const locale = opts.locale || 'en';
  // One extra, so leaving out the current article still returns `limit` stories.
  const ask = opts.excludeKey ? limit + 1 : limit;
  try {
    let cards = await query(ask, opts.category, locale);
    // Locale not translated yet: show the English stories rather than an empty list.
    if (!cards.length && locale !== 'en') cards = await query(ask, opts.category, 'en');
    return (opts.excludeKey ? cards.filter((c) => c.key !== opts.excludeKey) : cards).slice(0, limit);
  } catch (err) {
    console.error('[news] could not load articles from Graph', err);
    return [];
  }
}
