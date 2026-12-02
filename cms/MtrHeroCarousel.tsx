import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrSlideContentType } from './MtrItems';
import MtrCarousel from './mtrCarousel.client';
import { anchorProps, compositionNode, imageSrc } from './mtrShared';

/** Promotional slider: a navy message panel beside the slide artwork, in a rounded card. */
export const MtrHeroCarouselContentType = contentType({
  key: 'MtrHeroCarousel',
  baseType: '_component',
  displayName: '[MTR] Hero Carousel',
  description: 'Rotating promotional slides with image, heading, body and call to action.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Slides: {
      type: 'array',
      displayName: 'Slides',
      isLocalized: true,
      sortOrder: 10,
      items: { type: 'component', contentType: MtrSlideContentType },
    },
  },
});

type Props = { content: ContentProps<typeof MtrHeroCarouselContentType> };

/**
 * Metrolink slide artwork is 1710x1000 and has its own text built in, so it is shown whole
 * at that ratio, never cropped and never covered: the message sits in its own panel beside it.
 */
const SLIDE_RATIO = 'aspect-[171/100]';

export default function MtrHeroCarousel({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const slides = content.Slides ?? [];
  if (!slides.length) return null;

  const rendered = slides.map((s, i) => {
    const src = imageSrc(s?.Image);
    return (
      <div key={i} className="grid h-full grid-rows-[auto_1fr] bg-ml-navy lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)] lg:grid-rows-1">
        <div className={`${SLIDE_RATIO} w-full overflow-hidden bg-ml-night lg:order-2`}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={s?.ImageAlt ?? ''} loading={i === 0 ? 'eager' : 'lazy'} className="h-full w-full object-contain" />
          ) : null}
        </div>
        <div className="flex flex-col justify-center gap-4 p-7 text-white md:p-10 lg:order-1">
          <h2 className="m-0 text-[28px] font-extrabold leading-tight tracking-[-0.03em] !text-white xl:text-[36px]">{s?.Heading}</h2>
          {s?.Body ? <p className="m-0 text-base font-medium leading-relaxed text-ml-soft xl:text-lg">{s.Body}</p> : null}
          {s?.CtaLabel ? (
            <a {...anchorProps(s?.CtaUrl)} className="ml-btn ml-btn-yellow mt-2 self-start">
              {s.CtaLabel}
            </a>
          ) : null}
        </div>
      </div>
    );
  });

  return (
    <section {...pa(compositionNode(content))} aria-label="Featured" className="bg-ml-mist py-10 lg:py-14">
      <div {...pa('Slides')} className="ml-container">
        <div className="overflow-hidden rounded-[24px] shadow-ml-pop">
          <MtrCarousel slides={rendered} labels={slides.map((s) => s?.Heading ?? '')} />
        </div>
      </div>
    </section>
  );
}
