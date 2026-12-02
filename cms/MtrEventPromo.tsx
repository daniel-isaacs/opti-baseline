import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrEventItemContentType } from './MtrItems';
import { anchorProps, compositionNode, imageSrc, lineColor } from './mtrShared';

/**
 * Seasonal feature from the v2 mockup ("Free Ride Day"): a big yellow circle behind a
 * rounded photo with a tilted ticket stub, then a lime tag, heading, text, two buttons
 * and the "Ride to the big events" list (date block, title, line marker, link).
 */
export const MtrEventPromoContentType = contentType({
  key: 'MtrEventPromo',
  baseType: '_component',
  displayName: '[MTR] Event Promo',
  description: 'Seasonal promotion with photo, ticket stub, two buttons and a list of upcoming events.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. COMING UP · 18 DAYS', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Body: { type: 'string', displayName: 'Text', isLocalized: true, sortOrder: 20 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Photo', sortOrder: 30 },
    ImageAlt: { type: 'string', displayName: 'Photo Alt Text', isLocalized: true, sortOrder: 35 },
    TicketLabel: { type: 'string', displayName: 'Ticket Label', description: 'e.g. FREE RIDE DAY', isLocalized: true, sortOrder: 40 },
    TicketPrice: { type: 'string', displayName: 'Ticket Price', description: 'e.g. $0.00', sortOrder: 50 },
    TicketNote: { type: 'string', displayName: 'Ticket Note', description: 'e.g. Sat, Nov 21 · Every line, all day', isLocalized: true, sortOrder: 60 },
    TicketStamp: { type: 'string', displayName: 'Ticket Stub Text', description: 'e.g. ADMIT ALL', isLocalized: true, sortOrder: 70 },
    PrimaryLabel: { type: 'string', displayName: 'Primary Button Label', isLocalized: true, sortOrder: 80 },
    PrimaryUrl: { type: 'url', displayName: 'Primary Button Link', sortOrder: 90 },
    SecondaryLabel: { type: 'string', displayName: 'Secondary Button Label', isLocalized: true, sortOrder: 100 },
    SecondaryUrl: { type: 'url', displayName: 'Secondary Button Link', sortOrder: 110 },
    EventsHeading: { type: 'string', displayName: 'Events Heading', description: 'e.g. Ride to the big events', isLocalized: true, sortOrder: 120 },
    Events: { type: 'array', displayName: 'Events', isLocalized: true, sortOrder: 130, items: { type: 'component', contentType: MtrEventItemContentType } },
  },
});

type Props = { content: ContentProps<typeof MtrEventPromoContentType> };

export default function MtrEventPromo({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const img = imageSrc(content.Image);
  const events = content.Events ?? [];

  return (
    <section {...pa(compositionNode(content))} className="relative overflow-hidden bg-white pb-12 pt-14 lg:pb-12 lg:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 -top-60 h-[420px] w-[420px] rounded-full bg-ml-yellow lg:h-[640px] lg:w-[640px]" />
      <div className="ml-container relative grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <div className="relative pb-14 pr-6 lg:pb-16 lg:pr-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-ml-wash shadow-[0_40px_80px_-40px_rgba(0,40,77,.55)]">
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...pa('Image')} src={img} alt={content.ImageAlt ?? ''} className="absolute inset-0 block h-full w-full object-cover" />
            ) : null}
          </div>
          {content.TicketLabel || content.TicketPrice ? (
            <div className="absolute bottom-0 right-0 flex w-[260px] rotate-3 rounded-[20px] bg-white shadow-[0_30px_60px_-24px_rgba(0,40,77,.5)] sm:w-[320px]">
              <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
                <span {...pa('TicketLabel')} className="ml-label text-ml-ink">
                  {content.TicketLabel}
                </span>
                <span {...pa('TicketPrice')} className="text-[30px] font-extrabold leading-none tracking-[-0.035em] text-ml-navy sm:text-[36px]">
                  {content.TicketPrice}
                </span>
                <span {...pa('TicketNote')} className="text-sm font-bold leading-snug sm:text-base">
                  {content.TicketNote}
                </span>
              </div>
              <div aria-hidden="true" className="my-4 w-0 border-l-2 border-dashed border-[#c5d0dc]" />
              {content.TicketStamp ? (
                <div className="flex w-16 items-center justify-center rounded-r-[20px] bg-ml-lime sm:w-[72px]">
                  <span className="ml-label -rotate-90 whitespace-nowrap text-ml-navy">{content.TicketStamp}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-5">
          {content.Eyebrow ? (
            <span {...pa('Eyebrow')} className="ml-tag ml-tag-lime">
              {content.Eyebrow}
            </span>
          ) : null}
          <h2 {...pa('Heading')} className="ml-h2">
            {content.Heading}
          </h2>
          {content.Body ? (
            <p {...pa('Body')} className="m-0 max-w-[520px] text-lg font-medium leading-relaxed text-ml-ink">
              {content.Body}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            {content.PrimaryLabel ? (
              <a {...anchorProps(content.PrimaryUrl)} {...pa('PrimaryLabel')} className="ml-btn ml-btn-primary">
                {content.PrimaryLabel}
              </a>
            ) : null}
            {content.SecondaryLabel ? (
              <a {...anchorProps(content.SecondaryUrl)} {...pa('SecondaryLabel')} className="ml-btn ml-btn-outline">
                {content.SecondaryLabel}
              </a>
            ) : null}
          </div>
          {events.length ? (
            <div className="mt-3 flex flex-col">
              {content.EventsHeading ? (
                <span {...pa('EventsHeading')} className="pb-2 text-xl font-extrabold tracking-[-0.02em] text-ml-navy">
                  {content.EventsHeading}
                </span>
              ) : null}
              <ul {...pa('Events')} className="flex flex-col">
                {events.map((e, i) => (
                  <li key={i}>
                    <a
                      {...anchorProps(e?.Url)}
                      className="-mx-3 grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4 rounded-xl border-t border-ml-line px-3 py-4 text-ml-ink transition-all hover:translate-x-1 hover:bg-white hover:shadow-[0_8px_20px_-12px_rgba(0,40,77,.3)] sm:grid-cols-[64px_minmax(0,1fr)_auto]"
                    >
                      <span className="flex h-16 flex-col items-center justify-center rounded-xl bg-ml-navy text-white">
                        <span className="ml-label leading-[1.2] tracking-[.12em] text-ml-yellow">{e?.Month}</span>
                        <span className="text-[22px] font-extrabold leading-none">{e?.Day}</span>
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="text-lg font-extrabold text-ml-navy">{e?.Title}</span>
                        {e?.Meta ? (
                          <span className="flex items-center gap-2 text-base font-medium">
                            <span aria-hidden="true" className="h-3 w-3 flex-none rounded-[3px]" style={{ background: lineColor(e?.Color) }} />
                            {e.Meta}
                          </span>
                        ) : null}
                      </span>
                      {e?.LinkLabel ? <span className="ml-arrow-link col-start-2 sm:col-start-auto">{e.LinkLabel} →</span> : null}
                    </a>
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
