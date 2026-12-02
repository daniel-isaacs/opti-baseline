import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrCardContentType, MtrLinkItemContentType } from './MtrItems';
import { anchorProps, compositionNode, imageSrc } from './mtrShared';
import { Icon } from './mtrUi';

/** "Metrolink News" list beside agency highlight cards (ported, mockup card styling). */
export const MtrNewsHighlightsContentType = contentType({
  key: 'MtrNewsHighlights',
  baseType: '_component',
  displayName: '[MTR] News & Highlights',
  description: 'Dated news headlines with a View all link, next to stacked agency highlight cards.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    NewsHeading: { type: 'string', displayName: 'News Heading', isLocalized: true, sortOrder: 10 },
    NewsItems: {
      type: 'array',
      displayName: 'News Items',
      description: 'Label = headline, Meta = date.',
      isLocalized: true,
      sortOrder: 20,
      items: { type: 'component', contentType: MtrLinkItemContentType },
    },
    ViewAllLabel: { type: 'string', displayName: 'View All Label', isLocalized: true, sortOrder: 30 },
    ViewAllUrl: { type: 'url', displayName: 'View All Link', sortOrder: 40 },
    Highlights: {
      type: 'array',
      displayName: 'Highlights',
      description: 'Heading, banner image, text and link for each agency highlight.',
      isLocalized: true,
      sortOrder: 50,
      items: { type: 'component', contentType: MtrCardContentType },
    },
  },
});

type Props = { content: ContentProps<typeof MtrNewsHighlightsContentType> };

export default function MtrNewsHighlights({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const news = content.NewsItems ?? [];
  const highlights = content.Highlights ?? [];

  return (
    <section {...pa(compositionNode(content))} className="bg-ml-mist py-14 lg:py-24">
      <div className="ml-container grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <span className="ml-tag ml-tag-sky mb-4">News</span>
          <h2 {...pa('NewsHeading')} className="ml-h2 mb-8">
            {content.NewsHeading ?? 'Metrolink News'}
          </h2>
          <ul {...pa('NewsItems')} className="flex flex-col overflow-hidden rounded-[24px] border border-ml-line bg-white shadow-ml-card">
            {news.map((n, i) => (
              <li key={i} className={i ? 'border-t border-ml-line' : ''}>
                <a {...anchorProps(n?.Url)} className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-ml-mist">
                  <span className="flex flex-1 flex-col gap-1">
                    {n?.Meta ? <span className="ml-label text-sm text-ml-muted">{n.Meta}</span> : null}
                    <span className="text-lg font-extrabold leading-snug text-ml-navy group-hover:underline">{n?.Label}</span>
                  </span>
                  <Icon name="chevronRight" size={20} strokeWidth={2.4} className="flex-none text-ml-navy" />
                </a>
              </li>
            ))}
          </ul>
          {content.ViewAllLabel ? (
            <a {...anchorProps(content.ViewAllUrl)} {...pa('ViewAllLabel')} className="ml-btn ml-btn-outline mt-8">
              {content.ViewAllLabel}
            </a>
          ) : null}
        </div>

        <ul {...pa('Highlights')} className="flex flex-col gap-5 lg:pt-[92px]">
          {highlights.map((h, i) => {
            const src = imageSrc(h?.Image);
            return (
              <li key={i}>
                <a {...anchorProps(h?.Url)} className="ml-card block overflow-hidden">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={h?.ImageAlt ?? ''} className="block max-h-56 w-full object-cover" />
                  ) : null}
                  <div className="flex flex-col gap-2 px-6 pb-6 pt-5">
                    {h?.Heading ? <span className="text-xl font-extrabold leading-tight text-ml-navy">{h.Heading}</span> : null}
                    {h?.Body ? <span className="text-base font-medium leading-relaxed text-ml-ink">{h.Body}</span> : null}
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
