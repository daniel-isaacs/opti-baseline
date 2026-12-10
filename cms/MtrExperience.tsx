import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { OptimizelyComposition, getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { ComponentWrapper } from './wrappers';
import { jsonLdScripts } from './mtrJsonLd';

/**
 * Metrolink Trains experience: a Visual Builder page (section > row > column > element) with SEO and GEO
 * (AI answer engine) fields. It renders exactly like the shared BlankExperience; the extra fields feed the
 * page <head> (generateMetadata in app/[locale]/[[...slug]]/page.tsx) and the page's JSON-LD (the Page Schema field,
 * rendered below as <script type="application/ld+json">; see ./mtrJsonLd.ts for the accepted formats).
 *
 * Every field is optional. When one is empty the page keeps today's behaviour (title = page name + site name).
 * Fields sit in the "SEO" property group (key MtrSeo, declared in optimizely.config.mjs).
 *
 * Keep this file free of next/* and icon imports: the CMS CLI bundles every cms/*.tsx file.
 */
const SEO = 'MtrSeo';

export const SCHEMA_TYPE_ENUM = [
  { value: 'WebPage', displayName: 'Web page (default)' },
  { value: 'AboutPage', displayName: 'About page' },
  { value: 'ContactPage', displayName: 'Contact / help page' },
  { value: 'FAQPage', displayName: 'FAQ page' },
  { value: 'CollectionPage', displayName: 'Collection / listing page' },
  { value: 'Article', displayName: 'Article / news' },
];

export const MtrExperienceContentType = contentType({
  key: 'MtrExperience',
  baseType: '_experience',
  displayName: '[MTR] Experience',
  description: 'A Metrolink Trains page built in Visual Builder, with SEO and AI-answer (GEO) fields.',
  mayContainTypes: ['*'],
  properties: {
    MetaTitle: {
      type: 'string',
      displayName: 'Meta Title',
      description: 'Title in search results and AI answers. Aim for 50-60 characters. Empty: the page name + "| Metrolink".',
      isLocalized: true,
      group: SEO,
      sortOrder: 10,
    },
    MetaDescription: {
      type: 'string',
      displayName: 'Meta Description',
      description: 'The snippet under the title in search results. Aim for 140-160 characters, in plain words.',
      isLocalized: true,
      group: SEO,
      sortOrder: 20,
    },
    AiSummary: {
      type: 'string',
      displayName: 'Summary for AI Answers',
      description: 'One or two plain sentences that answer "what is this page about?" (AI answer engines quote short, direct statements). Empty: the Meta Description.',
      isLocalized: true,
      group: SEO,
      sortOrder: 30,
    },
    SocialImage: {
      type: 'contentReference',
      allowedTypes: ['_image'],
      displayName: 'Social Image',
      description: 'Image shown when the page is shared or previewed (1200 x 630 px works everywhere). Pick it from the CMS media library.',
      group: SEO,
      sortOrder: 40,
    },
    SocialTitle: {
      type: 'string',
      displayName: 'Social Title',
      description: 'Optional: a different title for share cards. Empty: the Meta Title.',
      isLocalized: true,
      group: SEO,
      sortOrder: 50,
    },
    SocialDescription: {
      type: 'string',
      displayName: 'Social Description',
      description: 'Optional: a different description for share cards. Empty: the Meta Description.',
      isLocalized: true,
      group: SEO,
      sortOrder: 60,
    },
    SchemaType: {
      type: 'string',
      displayName: 'Page Type (Structured Data)',
      description: 'What kind of page this is, for search engines and AI. Empty: Web page.',
      enum: SCHEMA_TYPE_ENUM,
      group: SEO,
      sortOrder: 70,
    },
    LastReviewed: {
      type: 'dateTime',
      displayName: 'Last Reviewed',
      description: 'When the facts on this page (fares, schedules, policies) were last checked. Empty: the last publish date.',
      isLocalized: true,
      group: SEO,
      sortOrder: 80,
    },
    CanonicalUrl: {
      type: 'url',
      displayName: 'Canonical URL',
      description: 'Only when the same content is also published at another address: the address search engines should use. Empty: this page.',
      group: SEO,
      sortOrder: 90,
    },
    NoIndex: {
      type: 'boolean',
      displayName: 'Hide from Search Engines',
      description: 'Adds "noindex" (and keeps the page out of the sitemap). For test, demo or campaign-only pages.',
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
      displayName: 'Page Schema (JSON-LD)',
      description: 'Structured data for search engines and AI answers, added to the page as written. One JSON-LD object or a list of them, as JSON or as JSON text (the GEO Schema Builder agent saves a list of text entries). Entries that are not valid JSON are ignored.',
      isLocalized: true,
      group: SEO,
      sortOrder: 120,
    },
  },
});

type Props = { content: ContentProps<typeof MtrExperienceContentType> };

/** Same output as BlankExperience: the Visual Builder composition. SEO fields are read by generateMetadata. */
export default function MtrExperience({ content }: Props) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { pa } = getPreviewUtils(content as any);
  const nodes = content.composition?.nodes ?? [];
  // Page Schema field -> one <script type="application/ld+json"> per JSON-LD object (none when the field is empty).
  const schema = jsonLdScripts(content.JsonLd).map((json, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />);

  if (nodes.length === 0) {
    return (
      <>
        {schema}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <main {...pa(content as any)} className="mx-auto my-12 max-w-2xl rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <p className="text-sm font-medium text-gray-500">This page is empty</p>
          <p className="mt-1 text-sm text-gray-400">Add a section, split it into rows and columns, then drop elements into them.</p>
        </main>
      </>
    );
  }

  return (
    <>
      {schema}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <main {...pa(content as any)}>
        <OptimizelyComposition nodes={nodes} ComponentWrapper={ComponentWrapper} />
      </main>
    </>
  );
}
