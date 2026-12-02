import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrCardContentType } from './MtrItems';
import { anchorProps, backgroundClass, columnsClass, compositionNode, imageSrc, lineColor, tagClass } from './mtrShared';
import { Marker, SectionHeader } from './mtrUi';
import type { MtrCardGridDisplayTemplate } from './MtrDisplayTemplates';

/**
 * Grid of teaser cards (ported), restyled to the v2 mockup's destination cards
 * (24px radius, soft navy shadow, Oswald eyebrow, 800-weight navy heading, accent marker).
 *  - Card: image on top, eyebrow, heading, text, optional CTA label.
 *  - Feature: the "Where to next?" mosaic: first card spans two rows (with optional round badge).
 *  - Tile: image with the heading on a navy band.
 *  - Icon: small icon above the heading.
 * Card style, columns, background and tag colour come from the MtrCardGridDefault display template.
 */
export const MtrCardGridContentType = contentType({
  key: 'MtrCardGrid',
  baseType: '_component',
  displayName: '[MTR] Card Grid',
  description: 'A section tag, heading and a grid of image cards, a feature mosaic, image tiles or icon tiles.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. DESTINATIONS', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    Cards: {
      type: 'array',
      displayName: 'Cards',
      isLocalized: true,
      sortOrder: 60,
      items: { type: 'component', contentType: MtrCardContentType },
    },
    CtaLabel: { type: 'string', displayName: 'View All Label', isLocalized: true, sortOrder: 70 },
    CtaUrl: { type: 'url', displayName: 'View All Link', sortOrder: 80 },
  },
});

type Props = {
  content: ContentProps<typeof MtrCardGridContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrCardGridDisplayTemplate>>;
};
export type Card = NonNullable<NonNullable<Props['content']['Cards']>[number]>;

function CardBody({ card, big = false }: { card: Card; big?: boolean }) {
  return (
    <div className="flex flex-1 flex-col gap-2 px-6 pb-6 pt-5">
      {card.Eyebrow ? <span className="ml-label text-ml-ink">{card.Eyebrow}</span> : null}
      {card.Heading ? (
        <span className={`font-extrabold leading-[1.1] tracking-[-0.025em] text-ml-navy ${big ? 'text-[26px] lg:text-[28px]' : 'text-[22px]'}`}>{card.Heading}</span>
      ) : null}
      {card.Body ? (
        <span className="flex items-start gap-2 text-base font-medium leading-[1.4] text-ml-ink">
          {card.Accent ? <Marker color={lineColor(card.Accent)} /> : null}
          {card.Body}
        </span>
      ) : null}
      {card.CtaLabel ? <span className="ml-arrow-link mt-auto pt-2">{card.CtaLabel} →</span> : null}
    </div>
  );
}

function Badge({ card }: { card: Card }) {
  if (!card.Badge) return null;
  return (
    <span className="absolute right-4 top-4 flex h-32 w-32 rotate-[8deg] flex-col items-center justify-center gap-2 rounded-full bg-ml-lime text-ml-navy shadow-[0_16px_32px_-12px_rgba(0,40,77,.5)] lg:right-6 lg:top-6 lg:h-44 lg:w-44 lg:gap-3">
      {card.BadgeEyebrow ? <span className="whitespace-nowrap font-[family-name:var(--font-tag)] text-xs font-semibold tracking-[.08em] lg:text-sm">{card.BadgeEyebrow}</span> : null}
      <span className="whitespace-nowrap text-xl font-extrabold leading-none tracking-[-0.03em] lg:text-[28px]">{card.Badge}</span>
    </span>
  );
}

export function CardItem({ card, big = false, minH = 'min-h-[200px]' }: { card: Card; big?: boolean; minH?: string }) {
  const src = imageSrc(card.Image);
  return (
    <a {...anchorProps(card.Url)} className="ml-card relative flex h-full flex-col overflow-hidden text-ml-ink">
      {src ? (
        <div className={`relative flex-1 bg-ml-wash ${minH}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={card.ImageAlt ?? ''} className="absolute inset-0 block h-full w-full object-cover" style={{ objectPosition: big ? '50% 35%' : '50% 50%' }} />
          <Badge card={card} />
        </div>
      ) : null}
      <CardBody card={card} big={big} />
    </a>
  );
}

export function TileItem({ card }: { card: Card }) {
  const src = imageSrc(card.Image);
  return (
    <a {...anchorProps(card.Url)} className="group relative block aspect-[4/3] overflow-hidden rounded-[24px] bg-ml-navy shadow-ml-card transition-shadow hover:shadow-ml-lift">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={card.ImageAlt ?? ''} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      ) : null}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(0,24,47,.92)] via-[rgba(0,24,47,.7)] to-transparent px-5 pb-5 pt-12">
        <span className="block text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white">{card.Heading}</span>
        {card.Body ? <span className="mt-1 block text-sm font-medium text-ml-soft">{card.Body}</span> : null}
        <span aria-hidden="true" className="mt-3 block h-1 w-10 rounded-full bg-ml-yellow transition-all group-hover:w-16" />
      </div>
    </a>
  );
}

export function IconItem({ card, dark }: { card: Card; dark: boolean }) {
  const src = imageSrc(card.Image);
  return (
    <a
      {...anchorProps(card.Url)}
      className={`flex h-full items-center gap-4 rounded-[20px] border p-5 transition-all hover:-translate-y-1 ${
        dark ? 'border-white/20 bg-white/[.06] hover:bg-white/[.12]' : 'border-ml-line bg-white shadow-ml-card hover:shadow-ml-lift'
      }`}
    >
      {src ? (
        <span className={`flex h-14 w-14 flex-none items-center justify-center rounded-full ${dark ? 'bg-white/10' : 'bg-ml-wash'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="h-8 w-8 object-contain" />
        </span>
      ) : card.Accent ? (
        <span aria-hidden="true" className="h-10 w-1.5 flex-none rounded-full" style={{ background: lineColor(card.Accent) }} />
      ) : null}
      <span className={`text-lg font-extrabold leading-tight ${dark ? 'text-white' : 'text-ml-navy'}`}>{card.Heading}</span>
    </a>
  );
}

export default function MtrCardGrid({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const bg = backgroundClass(displaySettings?.background);
  const cards = (content.Cards ?? []).filter(Boolean) as Card[];
  const variant = displaySettings?.variant ?? 'card';
  const isFeature = variant === 'feature';

  return (
    <section {...pa(compositionNode(content))} className={`${bg.section} py-14 lg:py-24`}>
      <div className="ml-container">
        <SectionHeader
          eyebrow={content.Eyebrow}
          heading={content.Heading}
          intro={content.Intro}
          tag={tagClass(displaySettings?.accent)}
          pa={pa}
          dark={bg.dark}
          linkLabel={isFeature ? content.CtaLabel : null}
          linkUrl={content.CtaUrl}
          linkField="CtaLabel"
          className="mb-8 lg:mb-9"
        />
        {isFeature ? (
          <ul {...pa('Cards')} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            {cards.map((card, i) => (
              <li key={i} className={i === 0 ? 'md:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
                <CardItem card={card} big={i === 0} minH={i === 0 ? 'min-h-[320px] lg:min-h-[440px]' : 'min-h-[200px]'} />
              </li>
            ))}
          </ul>
        ) : (
          <ul {...pa('Cards')} className={`grid grid-cols-1 gap-5 ${columnsClass(displaySettings?.columns)}`}>
            {cards.map((card, i) => (
              <li key={i}>
                {variant === 'tile' ? <TileItem card={card} /> : variant === 'icon' ? <IconItem card={card} dark={bg.dark} /> : <CardItem card={card} />}
              </li>
            ))}
          </ul>
        )}
        {!isFeature && content.CtaLabel ? (
          <div className="mt-10">
            <a {...anchorProps(content.CtaUrl)} {...pa('CtaLabel')} className={`ml-btn ${bg.dark ? 'ml-btn-white' : 'ml-btn-outline'}`}>
              {content.CtaLabel}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
