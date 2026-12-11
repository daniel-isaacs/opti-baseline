import { cache } from 'react';
import type { Metadata } from 'next';
import { getClient } from '@optimizely/cms-sdk';
import { OptimizelyComponent, withAppContext } from '@optimizely/cms-sdk/react/server';
import { notFound } from 'next/navigation';
import { DEFAULT_LOCALE } from '@/lib/locales';
import { siteOrigin } from '@/lib/siteHost';
import { siteConfig } from '@/lib/siteConfig';
import HomePageFallback from '@/app/_components/HomePageFallback';
import { withGraphRetry } from '@/lib/graphRetry';
import { buildSeoMetadata, type SeoContent } from '@/lib/seoMetadata';
import NewsArticleJsonLd from '@/app/_components/NewsArticleJsonLd';

type Props = {
  params: Promise<{ locale: string; slug?: string[] }>;
};

type Typed = { __typename?: string; _metadata?: { types?: string[] | null } | null };
/** True when the Graph item is of the given content type. */
const isType = (item: Typed | undefined, name: string) => item?.__typename === name || Boolean(item?._metadata?.types?.includes(name));

/**
 * Resolve a CMS page for the given locale + slug, scoped to this site's host.
 * Wrapped in React.cache so generateMetadata and the page body share ONE Graph
 * round-trip per request instead of fetching twice.
 *
 * The default-locale URL is indexed clean (no locale prefix) once a hostname is
 * configured, e.g. "/vb-demo/". Non-default locales keep their route segment in
 * `url.default` (e.g. "/fr/vb-demo/"), so we fold it back into the Graph path
 * and fall back across the prefixed/clean forms.
 */
const loadContent = cache(async (locale: string, slug: string[]) => {
  const cleanPath = slug.length ? `/${slug.join('/')}/` : '/';
  const isDefault = locale === DEFAULT_LOCALE;
  const prefixedPath = `/${locale}${cleanPath}`;
  const path = isDefault ? cleanPath : prefixedPath;

  const client = getClient();
  // Scope to this site's hostname so a shared root path ("/") resolves to THIS
  // site's page rather than another site indexed at the same path.
  const host = await siteOrigin();
  let content = await withGraphRetry(() => client.getContentByPath(path, { host }), 'page');

  if (!content?.[0]) {
    // Default locale: content under the site start page is indexed clean
    // ("/vb-demo/"), but content elsewhere keeps the locale prefix
    // ("/en/vb-demo/") — try the prefixed form before giving up.
    // Non-default locale: fall back to the default-locale version when this page
    // hasn't been translated/published yet (so it renders instead of 404ing).
    content = await withGraphRetry(() => client.getContentByPath(isDefault ? prefixedPath : cleanPath, { host }), 'page');
  }
  return content?.[0];
});

/**
 * Per-page <head> from the CMS. MtrExperience pages use their SEO fields (meta title / description, social card,
 * canonical, robots; see lib/seoMetadata.ts). Pages of other types (BlankExperience, Page) keep the original
 * behaviour: the start page uses the site title, other pages get "<Page> | Metrolink" (or their MetaTitle).
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug = [] } = await params;
  const content = await loadContent(locale, slug);
  const item = content as (SeoContent & { __typename?: string; _metadata?: { displayName?: string; types?: string[] } }) | undefined;
  const isNewsArticle = isType(item, 'MtrNewsArticle');
  if (isType(item, 'MtrExperience') || isNewsArticle) {
    return buildSeoMetadata(item, slug.length === 0, siteConfig, await siteOrigin(), { article: isNewsArticle });
  }
  const legacy = item as { MetaTitle?: string; _metadata?: { displayName?: string } } | undefined;
  if (slug.length === 0 && !legacy?.MetaTitle) {
    return { title: siteConfig.title, description: siteConfig.description };
  }
  const pageTitle = legacy?.MetaTitle || legacy?._metadata?.displayName;
  return {
    title: pageTitle ? `${pageTitle} | ${siteConfig.name}` : siteConfig.title,
  };
}

/**
 * Catch-all for CMS-managed content. `proxy.ts` rewrites clean URLs (/vb-demo)
 * into the locale-prefixed internal route (/en/vb-demo) so `locale` is populated
 * and the Graph path matches what the CMS indexed.
 */
async function Page({ params }: Props) {
  const { locale, slug = [] } = await params;
  const content = await loadContent(locale, slug);

  if (!content) {
    if (slug.length === 0) return <HomePageFallback />;
    notFound();
  }

  // News stories: the NewsArticle + breadcrumb structured data is generated from the story's fields.
  if (isType(content as Typed, 'MtrNewsArticle')) {
    return (
      <>
        <NewsArticleJsonLd content={content as never} origin={await siteOrigin()} />
        <OptimizelyComponent content={content} />
      </>
    );
  }

  return <OptimizelyComponent content={content} />;
}

export default withAppContext(Page);
