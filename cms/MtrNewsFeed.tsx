import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { anchorProps, backgroundClass, compositionNode, tagClass } from './mtrShared';
import { NEWS_CATEGORIES } from './mtrNewsConfig';
import { fetchNewsArticles } from './mtrNews';
import MtrNewsFeedClient from './mtrNewsFeed.client';
import type { MtrNewsFeedDisplayTemplate } from './MtrDisplayTemplates';

/**
 * The latest Metrolink news, listed automatically. Drop it on any page (the News page, the home page, a line page):
 * it shows the newest published MtrNewsArticle pages, so a new story appears everywhere the moment it is published.
 * What the editor chooses here is only the heading, how many stories, and an optional category.
 * Cards or a compact list, and the background, come from the MtrNewsFeedDefault display template.
 */
export const MtrNewsFeedContentType = contentType({
  key: 'MtrNewsFeed',
  baseType: '_component',
  displayName: '[MTR] News Feed',
  description: 'The newest news stories, listed automatically from the published news articles. Optional heading, category and story count.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. NEWS', isLocalized: true, sortOrder: 10 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 20 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 30 },
    Category: {
      type: 'string',
      displayName: 'Only This Category',
      description: 'Show only stories in this category. Empty: all news.',
      enum: NEWS_CATEGORIES,
      sortOrder: 40,
    },
    Count: { type: 'integer', displayName: 'Number of Stories', description: 'How many stories to show, from 1 to 24. Empty: 9.', minimum: 1, maximum: 24, sortOrder: 50 },
    ShowFilters: {
      type: 'boolean',
      displayName: 'Show Category Filter',
      description: 'Adds a row of category buttons above the stories. Best on the main News page.',
      sortOrder: 60,
    },
    ViewAllLabel: { type: 'string', displayName: 'View All Label', description: 'e.g. All news. Empty: no link.', isLocalized: true, sortOrder: 70 },
    ViewAllUrl: { type: 'url', displayName: 'View All Link', sortOrder: 80 },
  },
});

type Props = {
  content: ContentProps<typeof MtrNewsFeedContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrNewsFeedDisplayTemplate>>;
};

/** The articles, fetched on the server (an async child, so the heading above it renders without waiting). */
async function FeedBody({ category, count, locale, layout, showFilters }: { category?: string | null; count: number; locale?: string | null; layout: 'grid' | 'list'; showFilters: boolean }) {
  const cards = await fetchNewsArticles({ limit: count, category, locale });
  // Offer only the categories that have a story, in the order the editor model lists them.
  const present = new Set(cards.map((c) => c.category));
  const categories = NEWS_CATEGORIES.filter((c) => present.has(c.value)).map((c) => ({ value: c.value, label: c.displayName }));
  return <MtrNewsFeedClient cards={cards} layout={layout} showFilters={showFilters} categories={categories} />;
}

export default function MtrNewsFeed({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const meta = (content as { _metadata?: { locale?: string | null } })._metadata;
  const bg = backgroundClass(displaySettings?.background as string | undefined);
  const layout = displaySettings?.layout === 'list' ? 'list' : 'grid';
  const hasHeader = Boolean(content.Eyebrow || content.Heading || content.Intro);

  return (
    <section {...pa(compositionNode(content))} className={`mtr-section ${bg.section} py-12 lg:py-20`}>
      <div className="ml-container flex flex-col gap-8 lg:gap-10">
        {hasHeader ? (
          <div className="flex flex-col items-start gap-4">
            {content.Eyebrow ? (
              <span {...pa('Eyebrow')} className={tagClass(undefined)}>
                {content.Eyebrow}
              </span>
            ) : null}
            {content.Heading ? (
              <h2 {...pa('Heading')} className="ml-h2">
                {content.Heading}
              </h2>
            ) : null}
            {content.Intro ? (
              <p {...pa('Intro')} className="mtr-text m-0 max-w-[720px] text-base font-medium leading-6 [text-wrap:pretty] lg:text-lg lg:leading-7">
                {content.Intro}
              </p>
            ) : null}
          </div>
        ) : null}

        <FeedBody category={content.Category} count={content.Count ?? 9} locale={meta?.locale} layout={layout} showFilters={Boolean(content.ShowFilters)} />

        {content.ViewAllLabel ? (
          <div>
            <a {...anchorProps(content.ViewAllUrl)} {...pa('ViewAllLabel')} className="ml-btn ml-btn-outline">
              {content.ViewAllLabel}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
