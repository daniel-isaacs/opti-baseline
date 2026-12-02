import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { compositionNode, imageSrc } from './mtrShared';
import type { MtrPageHeaderDisplayTemplate } from './MtrDisplayTemplates';

/**
 * Interior page hero in the v2 mockup language: a navy band with the hero's decorative
 * rings, yellow section tag, big white heading and intro, and the page photo in a rounded
 * card beside it (stacked below the text on mobile).
 * Image position (right by default, or left) comes from the MtrPageHeaderDefault display template.
 */
export const MtrPageHeaderContentType = contentType({
  key: 'MtrPageHeader',
  baseType: '_component',
  displayName: '[MTR] Page Header',
  description: 'Page title banner with optional section tag, intro and photo.',
  compositionBehaviors: ['sectionEnabled', 'elementEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', isLocalized: true, sortOrder: 10 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 20 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 30 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Photo', description: 'Pick an image from the CMS media library.', sortOrder: 39 },
    ImageAlt: { type: 'string', displayName: 'Image Alt Text', isLocalized: true, sortOrder: 50 },
  },
});

type Props = {
  content: ContentProps<typeof MtrPageHeaderContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrPageHeaderDisplayTemplate>>;
};

export default function MtrPageHeader({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const img = imageSrc(content.Image);
  const imageLeft = displaySettings?.imagePosition === 'left';

  return (
    <section {...pa(compositionNode(content))} className="relative overflow-hidden bg-ml-navy text-white">
      <span aria-hidden="true" className="pointer-events-none absolute -left-40 -top-56 h-[640px] w-[640px] rounded-full border-[56px] border-[rgba(142,185,239,.10)]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-64 left-[30%] h-[420px] w-[420px] rounded-full border-2 border-[rgba(196,228,91,.35)]" />
      <div className={`ml-container relative grid items-center gap-10 py-12 lg:py-16 ${img ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14' : ''}`}>
        <div className={`flex max-w-[720px] flex-col gap-5 ${img && imageLeft ? 'lg:order-2' : ''}`}>
          {content.Eyebrow ? (
            <span {...pa('Eyebrow')} className="ml-tag">
              {content.Eyebrow}
            </span>
          ) : null}
          <h1 {...pa('Heading')} className="m-0 text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] !text-white [text-wrap:balance] lg:text-[60px]">
            {content.Heading}
          </h1>
          {content.Intro ? (
            <p {...pa('Intro')} className="m-0 max-w-[620px] text-lg font-medium leading-relaxed text-ml-soft [text-wrap:pretty] lg:text-xl">
              {content.Intro}
            </p>
          ) : null}
        </div>
        {img ? (
          <div className={`relative aspect-[16/10] overflow-hidden rounded-[24px] shadow-[0_30px_60px_-24px_rgba(0,0,0,.45)] ${imageLeft ? 'lg:order-1' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...pa('Image')} src={img} alt={content.ImageAlt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
