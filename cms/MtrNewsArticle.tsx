import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';
import { anchorProps, imageSrc, lineColor } from './mtrShared';
import { NEWS_CATEGORIES, NEWS_LINES, categoryLabel, formatNewsDate, lineLabel, parentPath } from './mtrNewsConfig';
import { fetchNewsArticles } from './mtrNews';
import { NewsCardView } from './mtrNewsCard';
import { jsonLdScripts } from './mtrJsonLd';

/**
 * A Metrolink news story: a TEMPLATED page. The editor fills in fields (headline, summary, category, date, photo,
 * body...) and the template does the rest: the layout is the same for every story, the story shows up in the news
 * lists, and the page <head> and the NewsArticle structured data are built from the fields (lib/seoMetadata.ts and
 * lib/newsSchema.ts, rendered by app/[locale]/[[...slug]]/page.tsx). Contrast with MtrExperience, where the editor
 * lays the page out freely in Visual Builder.
 *
 * Stories live under the News page (/news/<story>/). A story has no child pages.
 * The SEO fields sit in the same "SEO" group as MtrExperience (key MtrSeo, declared in optimizely.config.mjs) and
 * mean the same thing; every one is optional and falls back to the story's own fields.
 *
 * Keep this file free of next/* and icon imports: the CMS CLI bundles every cms/*.tsx file.
 */
const SEO = 'MtrSeo';

export const MtrNewsArticleContentType = contentType({
  key: 'MtrNewsArticle',
  baseType: '_page',
  displayName: '[MTR] News Article',
  description: 'A Metrolink news story. A templated page: fill in the fields and the layout, news lists and structured data are handled for you.',
  mayContainTypes: [],
  properties: {
    Headline: {
      type: 'string',
      displayName: 'Headline',
      description: 'The story headline, shown as the page title. Keep it under 100 characters.',
      isRequired: true,
      isLocalized: true,
      maxLength: 140,
      indexingType: 'searchable',
      sortOrder: 10,
    },
    Summary: {
      type: 'string',
      displayName: 'Summary',
      description: 'One or two plain sentences. Shown under the headline, on story cards and as the default search description.',
      isRequired: true,
      isLocalized: true,
      maxLength: 320,
      indexingType: 'searchable',
      sortOrder: 20,
    },
    Category: { type: 'string', displayName: 'Category', isRequired: true, enum: NEWS_CATEGORIES, indexingType: 'queryable', sortOrder: 30 },
    PublishDate: {
      type: 'dateTime',
      displayName: 'Publish Date',
      description: 'The date shown on the story. News lists sort by it, newest first.',
      isRequired: true,
      indexingType: 'queryable',
      sortOrder: 40,
    },
    UpdatedDate: {
      type: 'dateTime',
      displayName: 'Last Updated',
      description: 'Only if the story was changed after it was published. Shown on the story and in its structured data.',
      sortOrder: 50,
    },
    Author: {
      type: 'string',
      displayName: 'Byline',
      description: 'Who the story is from. Empty: Metrolink Media Relations.',
      isLocalized: true,
      sortOrder: 60,
    },
    Lines: {
      type: 'array',
      format: 'selectMany',
      displayName: 'Lines Affected',
      description: 'The Metrolink lines this story is about (leave empty if it is not about particular lines).',
      items: { type: 'string', enum: NEWS_LINES },
      indexingType: 'queryable',
      sortOrder: 70,
    },
    Featured: {
      type: 'boolean',
      displayName: 'Top Story',
      description: 'Lets this story be the large lead story on the News page (the newest top story wins).',
      indexingType: 'queryable',
      sortOrder: 80,
    },
    HeroImage: {
      type: 'contentReference',
      allowedTypes: ['_image'],
      displayName: 'Photo',
      description: 'The main photo, from the CMS media library. Wide photos (16:9) work best.',
      sortOrder: 90,
    },
    HeroImageAlt: {
      type: 'string',
      displayName: 'Photo Description',
      description: 'Describe the photo for people who cannot see it.',
      isLocalized: true,
      sortOrder: 100,
    },
    HeroCaption: { type: 'string', displayName: 'Photo Caption', description: 'Optional caption or credit under the photo.', isLocalized: true, sortOrder: 110 },
    Body: { type: 'richText', displayName: 'Story', description: 'The story text.', isLocalized: true, sortOrder: 120 },
    CtaLabel: { type: 'string', displayName: 'Button Label', description: 'Optional button after the story, e.g. Plan your trip.', isLocalized: true, sortOrder: 130 },
    CtaUrl: { type: 'url', displayName: 'Button Link', sortOrder: 140 },
    MediaContact: {
      type: 'string',
      displayName: 'Media Contact',
      description: 'Optional. Who reporters should contact about this story (name, phone, email).',
      isLocalized: true,
      sortOrder: 150,
    },

    // SEO and AI-answer fields: the same set, group and meaning as on MtrExperience (without Page Type and Last Reviewed:
    // a story is always a news article, and Last Updated above covers the date).
    MetaTitle: {
      type: 'string',
      displayName: 'Meta Title',
      description: 'Title in search results and AI answers. Aim for 50-60 characters. Empty: the headline + "| Metrolink".',
      isLocalized: true,
      group: SEO,
      sortOrder: 10,
    },
    MetaDescription: {
      type: 'string',
      displayName: 'Meta Description',
      description: 'The snippet under the title in search results. Aim for 140-160 characters. Empty: the story summary.',
      isLocalized: true,
      group: SEO,
      sortOrder: 20,
    },
    AiSummary: {
      type: 'string',
      displayName: 'Summary for AI Answers',
      description: 'One or two plain sentences that answer "what is this story about?" (AI answer engines quote short, direct statements). Empty: the story summary.',
      isLocalized: true,
      group: SEO,
      sortOrder: 30,
    },
    SocialImage: {
      type: 'contentReference',
      allowedTypes: ['_image'],
      displayName: 'Social Image',
      description: 'Image shown when the story is shared (1200 x 630 px works everywhere). Empty: the story photo.',
      group: SEO,
      sortOrder: 40,
    },
    SocialTitle: { type: 'string', displayName: 'Social Title', description: 'Optional: a different title for share cards. Empty: the Meta Title.', isLocalized: true, group: SEO, sortOrder: 50 },
    SocialDescription: {
      type: 'string',
      displayName: 'Social Description',
      description: 'Optional: a different description for share cards. Empty: the Meta Description.',
      isLocalized: true,
      group: SEO,
      sortOrder: 60,
    },
    CanonicalUrl: {
      type: 'url',
      displayName: 'Canonical URL',
      description: 'Only when the same story is also published at another address: the address search engines should use. Empty: this page.',
      group: SEO,
      sortOrder: 90,
    },
    NoIndex: {
      type: 'boolean',
      displayName: 'Hide from Search Engines',
      description: 'Adds "noindex". For test or draft-style stories.',
      group: SEO,
      sortOrder: 100,
    },
    NoFollow: {
      type: 'boolean',
      displayName: 'Do Not Follow Links',
      description: 'Adds "nofollow": search engines do not follow the links on this page. Rarely needed.',
      group: SEO,
      sortOrder: 110,
    },
    JsonLd: {
      type: 'json',
      displayName: 'Extra Page Schema (JSON-LD)',
      description:
        'Optional extra structured data, added to the page as written (the NewsArticle and breadcrumb data are generated from the fields above, do not repeat them). One JSON-LD object or a list of them, as JSON or as JSON text.',
      isLocalized: true,
      group: SEO,
      sortOrder: 120,
    },
  },
});

type Props = { content: ContentProps<typeof MtrNewsArticleContentType> };

type Meta = { key?: string | null; displayName?: string | null; locale?: string | null; url?: { default?: string | null } | null };

/** More stories under the article: the same category first, topped up with the newest others. Async, so the story renders first. */
async function RelatedNews({ category, excludeKey, locale, newsHref }: { category?: string | null; excludeKey?: string | null; locale?: string | null; newsHref: string }) {
  const cards = await fetchNewsArticles({ limit: 3, category, locale, excludeKey });
  if (cards.length < 3) {
    for (const c of await fetchNewsArticles({ limit: 6, locale, excludeKey })) {
      if (cards.length < 3 && !cards.some((x) => x.key === c.key)) cards.push(c);
    }
  }
  if (!cards.length) return null;
  return (
    <section aria-labelledby="more-news" className="bg-ml-mist py-12 lg:py-20">
      <div className="ml-container flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="more-news" className="ml-h2">
            More Metrolink news
          </h2>
          <a href={newsHref} className="ml-arrow-link">
            All news {'\u2192'}
          </a>
        </div>
        <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {cards.map((c) => (
            <li key={c.key}>
              <NewsCardView card={c} variant="card" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function MtrNewsArticle({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const meta = (content as unknown as { _metadata?: Meta })._metadata;
  const headline = content.Headline?.trim() || meta?.displayName || '';
  const newsHref = parentPath(meta?.url?.default);
  const homeHref = parentPath(newsHref);
  const catLabel = categoryLabel(content.Category);
  const published = formatNewsDate(content.PublishDate);
  const updated = formatNewsDate(content.UpdatedDate);
  const byline = content.Author?.trim() || 'Metrolink Media Relations';
  const hero = imageSrc(content.HeroImage);
  const lines = content.Lines ?? [];
  const schema = jsonLdScripts(content.JsonLd).map((json, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />);

  return (
    <>
      {schema}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <main {...pa(content as any)}>
        <article>
          <header className="relative overflow-hidden bg-ml-navy text-white">
            <span aria-hidden="true" className="pointer-events-none absolute -left-40 -top-56 h-[640px] w-[640px] rounded-full border-[56px] border-[rgba(142,185,239,.10)]" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-64 left-[30%] h-[420px] w-[420px] rounded-full border-2 border-[rgba(196,228,91,.35)]" />
            <div className={`ml-container relative flex flex-col gap-8 pt-8 lg:pt-10 ${hero ? 'pb-28 lg:pb-40' : 'pb-12 lg:pb-16'}`}>
              <nav aria-label="Breadcrumb">
                <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-sm font-bold text-ml-soft">
                  <li>
                    <a href={homeHref} className="hover:text-white hover:underline">
                      Home
                    </a>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <a href={newsHref} className="hover:text-white hover:underline">
                      News
                    </a>
                  </li>
                </ol>
              </nav>

              <div className="flex max-w-[900px] flex-col items-start gap-5">
                {catLabel ? (
                  <span {...pa('Category')} className="ml-tag">
                    {catLabel}
                  </span>
                ) : null}
                <h1 {...pa('Headline')} className="m-0 text-[36px] font-extrabold leading-[1.05] tracking-[-0.035em] !text-white [text-wrap:balance] md:text-[48px] lg:text-[60px]">
                  {headline}
                </h1>
                {content.Summary ? (
                  <p {...pa('Summary')} className="m-0 max-w-[720px] text-lg font-medium leading-relaxed text-ml-soft [text-wrap:pretty] lg:text-xl">
                    {content.Summary}
                  </p>
                ) : null}
                <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-ml-soft">
                  {published && content.PublishDate ? (
                    <time {...pa('PublishDate')} dateTime={content.PublishDate}>
                      {published}
                    </time>
                  ) : null}
                  <span aria-hidden="true">{'\u00b7'}</span>
                  <span {...pa('Author')}>By {byline}</span>
                  {updated && content.UpdatedDate ? (
                    <>
                      <span aria-hidden="true">{'\u00b7'}</span>
                      <span>
                        Updated <time dateTime={content.UpdatedDate}>{updated}</time>
                      </span>
                    </>
                  ) : null}
                </p>
                {lines.length ? (
                  <ul {...pa('Lines')} aria-label="Lines affected" className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {lines.map((l) => (
                      <li key={l} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white">
                        <span aria-hidden="true" className="h-3 w-3 rounded-full ring-2 ring-white/60" style={{ backgroundColor: lineColor(l) }} />
                        {lineLabel(l) ?? l}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </header>

          {hero ? (
            <figure className="ml-container relative -mt-20 lg:-mt-28">
              <div className="relative mx-auto aspect-[16/9] max-h-[640px] w-full overflow-hidden rounded-[24px] bg-ml-wash shadow-[0_30px_60px_-24px_rgba(0,0,0,.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...pa('HeroImage')} src={hero} alt={content.HeroImageAlt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              {content.HeroCaption ? (
                <figcaption {...pa('HeroCaption')} className="mx-auto mt-3 max-w-[760px] text-sm font-medium text-ml-muted">
                  {content.HeroCaption}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          <div className="mtr-section bg-white">
            <div className="ml-container py-12 lg:py-16">
              <div className="mx-auto max-w-[760px]">
                <div
                  {...pa('Body')}
                  className="prose max-w-none text-[17px] leading-relaxed prose-headings:font-extrabold prose-headings:tracking-[-0.025em] prose-h2:text-[28px] prose-h3:text-xl prose-a:font-bold prose-li:my-1"
                >
                  <RichTextRenderer content={content.Body?.json} />
                </div>

                {content.CtaLabel ? (
                  <p className="mb-0 mt-10">
                    <a {...anchorProps(content.CtaUrl)} {...pa('CtaLabel')} className="ml-btn ml-btn-primary">
                      {content.CtaLabel}
                    </a>
                  </p>
                ) : null}

                {content.MediaContact ? (
                  <aside className="mt-12 border-t border-ml-line pt-6">
                    <p className="ml-label m-0 text-ml-muted">Media contact</p>
                    <p {...pa('MediaContact')} className="mtr-text m-0 mt-2 whitespace-pre-line text-base font-medium leading-relaxed">
                      {content.MediaContact}
                    </p>
                  </aside>
                ) : null}

                <p className="mb-0 mt-10">
                  <a href={newsHref} className="ml-arrow-link">
                    {'\u2190'} All Metrolink news
                  </a>
                </p>
              </div>
            </div>
          </div>
        </article>

        <RelatedNews category={content.Category} excludeKey={meta?.key} locale={meta?.locale} newsHref={newsHref} />
      </main>
    </>
  );
}
