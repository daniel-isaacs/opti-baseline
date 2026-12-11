import type { Metadata } from 'next';
import { categoryLabel } from '@/cms/mtrNewsConfig';

/**
 * Page <head> metadata from the SEO fields of the two Metrolink page types:
 *   - MtrExperience (cms/MtrExperience.tsx): a Visual Builder page
 *   - MtrNewsArticle (cms/MtrNewsArticle.tsx): a templated news story (pass `{ article: true }`)
 *
 * Every field is optional. With none filled in the result is what the site always produced: the page name +
 * "| Metrolink" as the title, the site description, no robots rule. A news story also falls back to its own fields
 * (headline, summary, photo) and is described to social networks and search as an article. Pure function: no CMS or
 * Next imports beyond the Metadata type, so it is easy to test.
 */

type CmsUrl = { default?: string | null; hierarchical?: string | null } | null | undefined;
type CmsImage = { url?: CmsUrl } | null | undefined;

export type SeoContent = {
  MetaTitle?: string | null;
  MetaDescription?: string | null;
  AiSummary?: string | null;
  SocialImage?: CmsImage;
  SocialTitle?: string | null;
  SocialDescription?: string | null;
  CanonicalUrl?: CmsUrl;
  NoIndex?: boolean | null;
  NoFollow?: boolean | null;
  _metadata?: { displayName?: string | null } | null;
  composition?: { nodes?: unknown[] | null } | null;
  // MtrNewsArticle only
  Headline?: string | null;
  Summary?: string | null;
  Category?: string | null;
  PublishDate?: string | null;
  UpdatedDate?: string | null;
  Author?: string | null;
  HeroImage?: CmsImage;
};

type Site = { name: string; title: string; description: string };

const clean = (s: string | null | undefined): string | undefined => {
  const t = (s ?? '').replace(/\s+/g, ' ').trim();
  return t || undefined;
};

/** The Intro of the page's header block (a node placed directly on the page), used when no description is set. */
function headerIntro(nodes: unknown[] | null | undefined): string | undefined {
  for (const n of nodes ?? []) {
    const node = n as { component?: Record<string, unknown> | null; __typename?: string; Intro?: string };
    const comp = (node.component ?? node) as { Intro?: string; __typename?: string; _metadata?: { types?: string[] } };
    const isHeader = comp.__typename === 'MtrPageHeader' || comp._metadata?.types?.includes('MtrPageHeader');
    if (isHeader) return clean(comp.Intro);
  }
  return undefined;
}

/** Canonical must be absolute: the CMS may hand back a site-relative path, so resolve it against the site origin. */
function absolute(url: string | undefined, origin: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url, origin).toString();
  } catch {
    return url;
  }
}

export function buildSeoMetadata(item: SeoContent | undefined, isStartPage: boolean, site: Site, origin?: string, opts: { article?: boolean } = {}): Metadata {
  const article = Boolean(opts.article);
  const pageName = (article ? clean(item?.Headline) : undefined) ?? clean(item?._metadata?.displayName);
  const metaTitle = clean(item?.MetaTitle);

  // Title: as written when set (authors control the whole title); otherwise "<page name> | Metrolink".
  const title = metaTitle ?? (isStartPage || !pageName ? site.title : `${pageName} | ${site.name}`);
  const description =
    clean(item?.MetaDescription) ?? (article ? clean(item?.Summary) : undefined) ?? headerIntro(item?.composition?.nodes) ?? (isStartPage ? site.description : undefined);
  const aiSummary = clean(item?.AiSummary) ?? (article ? clean(item?.Summary) : undefined);

  const socialTitle = clean(item?.SocialTitle) ?? title;
  const socialDescription = clean(item?.SocialDescription) ?? description;
  const image = item?.SocialImage?.url?.default ?? (article ? item?.HeroImage?.url?.default : undefined) ?? undefined;
  const canonical = absolute(item?.CanonicalUrl?.default ?? undefined, origin);

  const index = !item?.NoIndex;
  const follow = !item?.NoFollow;

  const og = {
    siteName: site.name,
    title: socialTitle,
    ...(socialDescription ? { description: socialDescription } : {}),
    ...(image ? { images: [{ url: image }] } : {}),
  };
  const published = clean(item?.PublishDate);
  const modified = clean(item?.UpdatedDate) ?? published;
  const author = clean(item?.Author) ?? 'Metrolink Media Relations';
  const section = categoryLabel(item?.Category);

  return {
    title,
    ...(description ? { description } : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    // Only emit a robots tag when the page departs from the default, so ordinary pages stay unchanged.
    ...(index && follow ? {} : { robots: { index, follow } }),
    openGraph: article
      ? {
          ...og,
          type: 'article',
          ...(published ? { publishedTime: published } : {}),
          ...(modified ? { modifiedTime: modified } : {}),
          authors: [author],
          ...(section ? { section } : {}),
        }
      : { ...og, type: 'website' },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: socialTitle,
      ...(socialDescription ? { description: socialDescription } : {}),
      ...(image ? { images: [image] } : {}),
    },
    // The AI summary is exposed as a plain meta tag (answer engines read the visible page text and meta tags).
    ...(aiSummary ? { other: { 'ai-summary': aiSummary } } : {}),
  };
}
