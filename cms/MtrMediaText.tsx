import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';
import { anchorProps, backgroundClass, compositionNode, imageSrc } from './mtrShared';
import { Shell } from './mtrUi';
import type { MtrMediaTextDisplayTemplate } from './MtrDisplayTemplates';

/** Image beside rich text with an optional button (mockup "Free Ride Day" composition: rounded photo, tag, 44px heading). */
export const MtrMediaTextContentType = contentType({
  key: 'MtrMediaText',
  baseType: '_component',
  displayName: '[MTR] Media & Text',
  description: 'An image next to a section tag, heading, rich text and call to action. Image left or right.',
  compositionBehaviors: ['sectionEnabled', 'elementEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', isLocalized: true, sortOrder: 10 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 20 },
    Body: { type: 'richText', displayName: 'Body', isLocalized: true, sortOrder: 30 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Image', description: 'Pick an image from the CMS media library.', sortOrder: 39 },
    ImageAlt: { type: 'string', displayName: 'Image Alt Text', isLocalized: true, sortOrder: 45 },
    CtaLabel: { type: 'string', displayName: 'CTA Label', isLocalized: true, sortOrder: 60 },
    CtaUrl: { type: 'url', displayName: 'CTA Link', sortOrder: 70 },
  },
});

type Props = {
  content: ContentProps<typeof MtrMediaTextContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrMediaTextDisplayTemplate>>;
};

export default function MtrMediaText({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const img = imageSrc(content.Image);
  const inColumn = !!compositionNode(content);
  const bg = inColumn ? { section: '', dark: false } : backgroundClass(displaySettings?.background);
  const imageRight = displaySettings?.imagePosition === 'right';

  return (
    <Shell
      attrs={pa(compositionNode(content))}
      inColumn={inColumn}
      bg={bg.section}
      padding="py-12 lg:py-20"
      containerClass={`grid items-center gap-10 ${img ? 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16' : ''}`}
    >
        {img ? (
          <div className={`relative aspect-[4/3] overflow-hidden rounded-[24px] shadow-[0_40px_80px_-40px_rgba(0,40,77,.55)] ${imageRight ? 'lg:order-2' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...pa('Image')} src={img} alt={content.ImageAlt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        ) : null}
        <div className={`flex min-w-0 flex-col gap-5 ${img ? '' : 'max-w-[880px]'}`}>
          {content.Eyebrow ? (
            <span {...pa('Eyebrow')} className={`ml-tag ${bg.dark ? '' : 'ml-tag-lime'}`}>
              {content.Eyebrow}
            </span>
          ) : null}
          {content.Heading ? (
            <h2 {...pa('Heading')} className={`ml-h2 ${bg.dark ? '!text-white' : ''}`}>
              {content.Heading}
            </h2>
          ) : null}
          <div
            {...pa('Body')}
            className={`prose max-w-none text-[17px] leading-relaxed prose-headings:font-extrabold prose-headings:tracking-[-0.02em] prose-h3:mb-2 prose-h3:mt-6 prose-h3:text-xl prose-li:my-1 ${
              bg.dark ? 'prose-invert text-ml-soft prose-strong:text-white' : 'ml-prose prose-headings:text-ml-navy prose-strong:text-ml-ink'
            }`}
          >
            <RichTextRenderer content={content.Body?.json} />
          </div>
          {content.CtaLabel ? (
            <a {...anchorProps(content.CtaUrl)} {...pa('CtaLabel')} className={`ml-btn mt-1 self-start ${bg.dark ? 'ml-btn-yellow' : 'ml-btn-primary'}`}>
              {content.CtaLabel}
            </a>
          ) : null}
        </div>
    </Shell>
  );
}
