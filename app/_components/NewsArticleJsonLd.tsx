import { buildNewsSchema } from '@/lib/newsSchema';
import { serializeJsonLd } from '@/cms/mtrJsonLd';
import { categoryLabel, lineLabel } from '@/cms/mtrNewsConfig';
import { imageSrc, type MtrImageRef } from '@/cms/mtrShared';

/**
 * The structured data of a news story (NewsArticle + breadcrumbs), generated from the story's own fields and written
 * as <script type="application/ld+json">. Rendered by the catch-all route, which knows the host the page is served on
 * (the structured data needs absolute addresses). Extra, hand-written schema in the story's Page Schema field is
 * rendered separately by the story template itself.
 */
type Story = {
  _metadata?: { displayName?: string | null; locale?: string | null; url?: { default?: string | null } | null } | null;
  Headline?: string | null;
  Summary?: string | null;
  MetaDescription?: string | null;
  Category?: string | null;
  PublishDate?: string | null;
  UpdatedDate?: string | null;
  Author?: string | null;
  Lines?: string[] | null;
  HeroImage?: MtrImageRef;
  SocialImage?: MtrImageRef;
};

export default function NewsArticleJsonLd({ content, origin }: { content: Story; origin?: string }) {
  const path = content._metadata?.url?.default;
  const headline = (content.Headline ?? content._metadata?.displayName ?? '').trim();
  if (!path || !origin || !headline) return null;

  const docs = buildNewsSchema({
    origin,
    path,
    headline,
    description: (content.MetaDescription ?? content.Summary ?? '').trim() || null,
    image: imageSrc(content.SocialImage) ?? imageSrc(content.HeroImage),
    published: content.PublishDate,
    updated: content.UpdatedDate,
    author: content.Author,
    section: categoryLabel(content.Category),
    lines: (content.Lines ?? []).map((l) => lineLabel(l) ?? l),
    locale: content._metadata?.locale,
  });

  return (
    <>
      {docs.map((doc, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(doc) }} />
      ))}
    </>
  );
}
