import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';
import { MtrDiscountContentType, MtrTicketOptionContentType } from './MtrItems';
import { anchorProps, compositionNode, resolveUrl } from './mtrShared';
import { SectionHeader } from './mtrUi';
import MtrTicketPicker, { type TicketChoice } from './mtrTicketFinder.client';

/**
 * "Your first ride, made easy." from the v2 mockup: section header with "Compare all
 * tickets", then a rounded light-blue panel holding the ride-frequency picker, the
 * recommended pass card and the "Do you qualify for a discount?" chips.
 */
export const MtrTicketFinderContentType = contentType({
  key: 'MtrTicketFinder',
  baseType: '_component',
  displayName: '[MTR] Ticket Finder',
  description: 'Ride-frequency picker with a recommended pass, plus discount chips.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. TICKETS & FARES', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    CtaLabel: { type: 'string', displayName: 'Button Label', description: 'e.g. Compare all tickets', isLocalized: true, sortOrder: 30 },
    CtaUrl: { type: 'url', displayName: 'Button Link', sortOrder: 40 },
    Question: { type: 'string', displayName: 'Question', description: 'e.g. Which ticket is right for you?', isLocalized: true, sortOrder: 50 },
    QuestionHint: { type: 'string', displayName: 'Question Hint', description: 'e.g. Tell us how you’ll ride.', isLocalized: true, sortOrder: 60 },
    Options: { type: 'array', displayName: 'Options', isLocalized: true, sortOrder: 70, items: { type: 'component', contentType: MtrTicketOptionContentType } },
    DefaultOption: { type: 'integer', displayName: 'Selected Option', description: 'Which option is selected first (1 = first).', minimum: 1, sortOrder: 80 },
    DiscountHeading: { type: 'string', displayName: 'Discount Heading', isLocalized: true, sortOrder: 90 },
    DiscountBody: { type: 'string', displayName: 'Discount Text', isLocalized: true, sortOrder: 100 },
    DiscountLinkLabel: { type: 'string', displayName: 'Discount Link Label', isLocalized: true, sortOrder: 110 },
    DiscountUrl: { type: 'url', displayName: 'Discount Link', sortOrder: 120 },
    Discounts: { type: 'array', displayName: 'Discounts', isLocalized: true, sortOrder: 130, items: { type: 'component', contentType: MtrDiscountContentType } },
  },
});

type Props = { content: ContentProps<typeof MtrTicketFinderContentType> };

/** Icon / panel colours per accent (mockup values). */
const ACCENTS: Record<string, TicketChoice['accent']> = {
  blue: { ic: '#0075DE', fg: '#fff', bg: '#e9f1fb', ring: '#8EB9EF' },
  yellow: { ic: '#FFD700', fg: '#003D73', bg: '#FFF3B0', ring: '#FFD700' },
  lime: { ic: '#C4E45B', fg: '#003D73', bg: '#EEF7D6', ring: '#C4E45B' },
  sky: { ic: '#8EB9EF', fg: '#003D73', bg: '#e9f1fb', ring: '#8EB9EF' },
};

export default function MtrTicketFinder({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const choices: TicketChoice[] = (content.Options ?? []).filter(Boolean).map((o) => {
    const r = resolveUrl(o?.Url);
    return {
      label: o?.Label ?? '',
      sublabel: o?.Sublabel ?? '',
      icon: o?.Icon ?? 'arrow',
      accent: ACCENTS[o?.Accent ?? ''] ?? ACCENTS.blue,
      passName: o?.PassName ?? '',
      price: o?.Price ?? '',
      priceNote: o?.PriceNote ?? '',
      details: <RichTextRenderer content={o?.Details?.json} />,
      linkLabel: o?.LinkLabel ?? '',
      href: r?.href ?? '#',
      external: r?.external ?? false,
    };
  });
  const discounts = content.Discounts ?? [];

  return (
    <section {...pa(compositionNode(content))} id="tickets" className="scroll-mt-20 bg-white py-14 lg:py-24">
      <div className="ml-container">
        <SectionHeader
          eyebrow={content.Eyebrow}
          heading={content.Heading}
          intro={content.Intro}
          pa={pa}
          linkLabel={content.CtaLabel}
          linkUrl={content.CtaUrl}
          linkField="CtaLabel"
          linkStyle="button"
        />
        <div className="flex flex-col overflow-hidden rounded-[32px] bg-ml-panel">
          <div {...pa('Options')}>
            <MtrTicketPicker question={content.Question ?? ''} hint={content.QuestionHint ?? ''} choices={choices} initial={(content.DefaultOption ?? 1) - 1} />
          </div>
          {discounts.length || content.DiscountHeading ? (
            <div className="grid items-start gap-8 border-t border-[rgba(0,61,115,.2)] bg-ml-wash px-5 pb-8 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <div className="flex flex-col gap-1">
                <span {...pa('DiscountHeading')} className="text-xl font-extrabold leading-7 text-ml-navy">
                  {content.DiscountHeading}
                </span>
                {content.DiscountBody ? (
                  <span {...pa('DiscountBody')} className="text-base font-medium leading-6 text-ml-ink">
                    {content.DiscountBody}
                  </span>
                ) : null}
                {content.DiscountLinkLabel ? (
                  <a {...anchorProps(content.DiscountUrl)} {...pa('DiscountLinkLabel')} className="ml-arrow-link mt-1 self-start">
                    {content.DiscountLinkLabel} →
                  </a>
                ) : null}
              </div>
              <ul {...pa('Discounts')} className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 xl:grid-cols-5">
                {discounts.map((d, i) => (
                  <li key={i} className="flex flex-col items-start gap-2">
                    <span className="whitespace-nowrap rounded-full bg-ml-lime px-3 py-1 text-sm font-bold leading-5 text-ml-navy">{d?.Value}</span>
                    <span className="text-base font-bold leading-6 text-ml-navy">{d?.Label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
