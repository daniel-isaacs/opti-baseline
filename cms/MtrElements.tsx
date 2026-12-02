import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';
import { MtrCardContentType, MtrEventItemContentType, MtrFaqItemContentType, MtrLinkItemContentType, MtrStatItemContentType, MtrSupportItemContentType } from './MtrItems';
import { anchorProps, compositionNode, imageSrc, isLightAccent, lineColor, resolveUrl, tagClass, type MtrUrl } from './mtrShared';
import { Icon } from './mtrUi';
import MtrFindSearch, { type FindOption } from './mtrFindBar.client';
import { CardItem, IconItem, TileItem, type Card } from './MtrCardGrid';
import type {
  MtrButtonsDisplayTemplate,
  MtrCardDisplayTemplate,
  MtrHeadingDisplayTemplate,
  MtrImageDisplayTemplate,
} from './MtrDisplayTemplates';

/**
 * Elements for Visual Builder columns. Each one is a small, single-purpose piece (a heading, an image, a row of
 * buttons...) that an editor drops into a column of a section. They read the surrounding section's "tone"
 * (CSS variables set by the section / navy column surface), so the same element suits white, light-blue and
 * navy backgrounds. Each marks its own editing boundary with pa(compositionNode(content)).
 *
 * Also here: Card, Stat and Support wrappers that let the existing item types (MtrCard, MtrStatItem,
 * MtrSupportItem, which also feed the Card Grid / Stats / Support blocks) be placed as elements.
 */

const loc = (sortOrder: number, displayName: string, description?: string) => ({
  type: 'string' as const,
  displayName,
  ...(description ? { description } : {}),
  isLocalized: true,
  sortOrder,
});

// ── Heading ─────────────────────────────────────────────────────────────────────────────────────────
export const MtrHeadingContentType = contentType({
  key: 'MtrHeading',
  baseType: '_component',
  displayName: '[MTR] Heading',
  description: 'A section tag, heading, intro and optional link. Drop it at the top of a column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: loc(10, 'Section Tag', 'e.g. DESTINATIONS'),
    Heading: loc(20, 'Heading'),
    Intro: loc(30, 'Intro'),
    LinkLabel: loc(40, 'Link Label', 'e.g. Explore all destinations'),
    LinkUrl: { type: 'url', displayName: 'Link', sortOrder: 50 },
  },
});

export function MtrHeading({ content, displaySettings }: { content: ContentProps<typeof MtrHeadingContentType>; displaySettings?: Partial<ContentProps<typeof MtrHeadingDisplayTemplate>> }) {
  const { pa } = getPreviewUtils(content);
  const medium = displaySettings?.size === 'medium';
  return (
    <div {...pa(compositionNode(content))} className="flex flex-col items-start gap-4">
      {content.Eyebrow ? (
        <span {...pa('Eyebrow')} className={tagClass(displaySettings?.tagColor as string | undefined)}>
          {content.Eyebrow}
        </span>
      ) : null}
      {content.Heading ? (
        <h2 {...pa('Heading')} className={`ml-h2 ${medium ? 'text-[26px] lg:text-[32px]' : ''}`}>
          {content.Heading}
        </h2>
      ) : null}
      {content.Intro ? (
        <p {...pa('Intro')} className="mtr-text m-0 max-w-[720px] text-base font-medium leading-6 [text-wrap:pretty] lg:text-lg lg:leading-7">
          {content.Intro}
        </p>
      ) : null}
      {content.LinkLabel ? (
        <a {...anchorProps(content.LinkUrl)} {...pa('LinkLabel')} className="ml-arrow-link">
          {content.LinkLabel} →
        </a>
      ) : null}
    </div>
  );
}

// ── Image ───────────────────────────────────────────────────────────────────────────────────────────
export const MtrImageContentType = contentType({
  key: 'MtrImage',
  baseType: '_component',
  displayName: '[MTR] Image',
  description: 'A rounded photo, with an optional tilted ticket stub over its corner (e.g. FREE RIDE DAY $0.00).',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Image', description: 'Pick an image from the CMS media library.', sortOrder: 10 },
    ImageAlt: loc(20, 'Image Alt Text'),
    TicketLabel: loc(30, 'Ticket Label', 'Optional ticket stub, e.g. FREE RIDE DAY'),
    TicketPrice: { type: 'string', displayName: 'Ticket Price', description: 'e.g. $0.00', sortOrder: 40 },
    TicketNote: loc(50, 'Ticket Note', 'e.g. Sat, Nov 21 · Every line, all day'),
    TicketStamp: loc(60, 'Ticket Stub Text', 'e.g. ADMIT ALL'),
  },
});

const ASPECT: Record<string, string> = { fourByThree: 'aspect-[4/3]', sixteenByTen: 'aspect-[16/10]', threeByTwo: 'aspect-[3/2]', square: 'aspect-square' };

export function MtrImage({ content, displaySettings }: { content: ContentProps<typeof MtrImageContentType>; displaySettings?: Partial<ContentProps<typeof MtrImageDisplayTemplate>> }) {
  const { pa } = getPreviewUtils(content);
  const src = imageSrc(content.Image);
  if (!src) return null;
  const ticket = Boolean(content.TicketLabel || content.TicketPrice);
  return (
    <div {...pa(compositionNode(content))} className={`relative ${ticket ? 'pb-14 pr-6 lg:pb-16 lg:pr-12' : ''}`}>
      <div className={`relative overflow-hidden rounded-[24px] bg-ml-wash shadow-[0_40px_80px_-40px_rgba(0,40,77,.55)] ${ASPECT[displaySettings?.aspect ?? 'fourByThree'] ?? ASPECT.fourByThree}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...pa('Image')} src={src} alt={content.ImageAlt ?? ''} className="absolute inset-0 block h-full w-full object-cover" />
      </div>
      {ticket ? (
        <div className="absolute bottom-0 right-0 flex w-[260px] rotate-3 rounded-[20px] bg-white shadow-[0_30px_60px_-24px_rgba(0,40,77,.5)] sm:w-[320px]">
          <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
            <span {...pa('TicketLabel')} className="ml-label text-ml-ink">
              {content.TicketLabel}
            </span>
            <span {...pa('TicketPrice')} className="text-[30px] font-extrabold leading-none tracking-[-0.035em] text-ml-navy sm:text-[36px]">
              {content.TicketPrice}
            </span>
            <span {...pa('TicketNote')} className="text-sm font-bold leading-snug text-ml-ink sm:text-base">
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
  );
}

// ── Buttons ─────────────────────────────────────────────────────────────────────────────────────────
export const MtrButtonsContentType = contentType({
  key: 'MtrButtons',
  baseType: '_component',
  displayName: '[MTR] Buttons',
  description: 'One or two pill buttons: a filled primary and an outlined secondary.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    PrimaryLabel: loc(10, 'Primary Label'),
    PrimaryUrl: { type: 'url', displayName: 'Primary Link', sortOrder: 20 },
    SecondaryLabel: loc(30, 'Secondary Label'),
    SecondaryUrl: { type: 'url', displayName: 'Secondary Link', sortOrder: 40 },
  },
});

export function MtrButtons({ content, displaySettings }: { content: ContentProps<typeof MtrButtonsContentType>; displaySettings?: Partial<ContentProps<typeof MtrButtonsDisplayTemplate>> }) {
  const { pa } = getPreviewUtils(content);
  if (!content.PrimaryLabel && !content.SecondaryLabel) return null;
  return (
    <div {...pa(compositionNode(content))} className={`flex flex-wrap gap-3 ${displaySettings?.align === 'center' ? 'justify-center' : ''}`}>
      {content.PrimaryLabel ? (
        <a {...anchorProps(content.PrimaryUrl)} {...pa('PrimaryLabel')} className="ml-btn mtr-btn-1">
          {content.PrimaryLabel}
        </a>
      ) : null}
      {content.SecondaryLabel ? (
        <a {...anchorProps(content.SecondaryUrl)} {...pa('SecondaryLabel')} className="ml-btn mtr-btn-2">
          {content.SecondaryLabel}
        </a>
      ) : null}
    </div>
  );
}

// ── Event item as an element ────────────────────────────────────────────────────────────────────────

/** MtrEventItem as an element: date block, title, line marker and link. Stack several under a Heading element. */
export function MtrEventElement({ content }: { content: ContentProps<typeof MtrEventItemContentType> }) {
  const { pa } = getPreviewUtils(content);
  return (
    <a
      {...anchorProps(content.Url)}
      {...pa(compositionNode(content))}
      className="mtr-text grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4 rounded-xl border-t border-[var(--mtr-card-bd)] pt-4 transition-transform hover:translate-x-1 sm:grid-cols-[64px_minmax(0,1fr)_auto]"
    >
      <span className="flex h-16 flex-col items-center justify-center rounded-xl bg-ml-navy text-white ring-1 ring-white/20">
        <span {...pa('Month')} className="ml-label leading-[1.2] tracking-[.12em] text-ml-yellow">
          {content.Month}
        </span>
        <span {...pa('Day')} className="text-[22px] font-extrabold leading-none">
          {content.Day}
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span {...pa('Title')} className="mtr-heading text-lg font-extrabold">
          {content.Title}
        </span>
        {content.Meta ? (
          <span {...pa('Meta')} className="flex items-center gap-2 text-base font-medium">
            <span aria-hidden="true" className="h-3 w-3 flex-none rounded-[3px]" style={{ background: lineColor(content.Color) }} />
            {content.Meta}
          </span>
        ) : null}
      </span>
      {content.LinkLabel ? <span className="ml-arrow-link col-start-2 sm:col-start-auto">{content.LinkLabel} →</span> : null}
    </a>
  );
}

// ── Link item as an element ─────────────────────────────────────────────────────────────────────────

/** MtrLinkItem as an element: a link row with an accent bar, optional meta line and description. */
export function MtrLinkElement({ content }: { content: ContentProps<typeof MtrLinkItemContentType> }) {
  const { pa } = getPreviewUtils(content);
  return (
    <a
      {...anchorProps(content.Url)}
      {...pa(compositionNode(content))}
      className="group flex items-center gap-4 rounded-2xl border border-[var(--mtr-card-bd)] bg-[var(--mtr-card)] px-5 py-4 transition-colors hover:border-ml-mute-bd"
    >
      <span aria-hidden="true" className="w-1 self-stretch rounded-full bg-ml-blue" />
      <span className="flex flex-1 flex-col gap-1">
        {content.Meta ? (
          <span {...pa('Meta')} className="ml-label mtr-text text-sm opacity-75">
            {content.Meta}
          </span>
        ) : null}
        <span {...pa('Label')} className="mtr-heading text-base font-extrabold leading-snug">
          {content.Label}
        </span>
        {content.Description ? (
          <span {...pa('Description')} className="mtr-text text-sm font-medium">
            {content.Description}
          </span>
        ) : null}
      </span>
      <Icon name="chevronRight" size={18} strokeWidth={2.4} className="mtr-heading flex-none transition-transform group-hover:translate-x-1" />
    </a>
  );
}

// ── FAQ item as an element ──────────────────────────────────────────────────────────────────────────

/** MtrFaqItem as an element: one question that opens to a rich-text answer (native <details>, no client JS). */
export function MtrFaqElement({ content }: { content: ContentProps<typeof MtrFaqItemContentType> }) {
  const { pa } = getPreviewUtils(content);
  return (
    <details {...pa(compositionNode(content))} className="group rounded-[20px] border border-[var(--mtr-card-bd)] bg-[var(--mtr-card)] transition-shadow open:shadow-ml-card">
      <summary className="mtr-heading flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-lg font-extrabold leading-snug [&::-webkit-details-marker]:hidden">
        <span {...pa('Question')}>{content.Question}</span>
        <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-ml-wash text-ml-navy transition-transform group-open:rotate-180">
          <Icon name="chevronDown" size={18} strokeWidth={2.6} />
        </span>
      </summary>
      <div {...pa('Answer')} className="prose max-w-none px-6 pb-6 text-base prose-li:my-1">
        <RichTextRenderer content={content.Answer?.json} />
      </div>
    </details>
  );
}

// ── Number card ─────────────────────────────────────────────────────────────────────────────────────
export const MtrNumberCardContentType = contentType({
  key: 'MtrNumberCard',
  baseType: '_component',
  displayName: '[MTR] Phone Number Card',
  description: 'A navy card with a label, a phone number and a note (e.g. SAFETY & SECURITY 866-640-5190).',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Label: loc(10, 'Label', 'e.g. SAFETY & SECURITY'),
    PhoneNumber: { type: 'string', displayName: 'Phone Number', description: 'e.g. 866-640-5190', sortOrder: 20 },
    Note: loc(30, 'Note', 'e.g. Immediate safety assistance'),
    Url: { type: 'url', displayName: 'Link', description: 'e.g. sms:8666405190 or tel:8666405190. Defaults to calling the number.', sortOrder: 40 },
  },
});

export function MtrNumberCard({ content }: { content: ContentProps<typeof MtrNumberCardContentType> }) {
  const { pa } = getPreviewUtils(content);
  if (!content.PhoneNumber) return null;
  const href = resolveUrl(content.Url)?.href ?? `tel:${content.PhoneNumber.replace(/\D/g, '')}`;
  return (
    <a {...pa(compositionNode(content))} href={href} className="flex flex-col gap-1 self-start rounded-2xl bg-ml-navy px-5 py-4 text-white transition-colors hover:bg-[#002a50]">
      <span {...pa('Label')} className="ml-label text-ml-yellow">
        {content.Label}
      </span>
      <strong {...pa('PhoneNumber')} className="text-[22px] font-extrabold tracking-[.04em] [font-variant-numeric:tabular-nums]">
        {content.PhoneNumber}
      </strong>
      {content.Note ? (
        <span {...pa('Note')} className="text-base font-medium">
          {content.Note}
        </span>
      ) : null}
    </a>
  );
}

// ── Alert sign-up ───────────────────────────────────────────────────────────────────────────────────
export const MtrAlertSignupContentType = contentType({
  key: 'MtrAlertSignup',
  baseType: '_component',
  displayName: '[MTR] Alert Sign-up',
  description: 'A bell icon, short text and a button ("Get alerts for your lines"). Looks best on a navy column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Heading: loc(10, 'Heading'),
    Body: loc(20, 'Text'),
    CtaLabel: loc(30, 'Button Label'),
    CtaUrl: { type: 'url', displayName: 'Button Link', sortOrder: 40 },
  },
});

export function MtrAlertSignup({ content }: { content: ContentProps<typeof MtrAlertSignupContentType> }) {
  const { pa } = getPreviewUtils(content);
  return (
    <div {...pa(compositionNode(content))} className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
      <span aria-hidden="true" className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-ml-lime text-ml-navy">
        <Icon name="bell" size={26} strokeWidth={2.2} />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <span {...pa('Heading')} className="mtr-heading text-xl font-extrabold leading-7">
          {content.Heading}
        </span>
        {content.Body ? (
          <span {...pa('Body')} className="mtr-text text-base font-medium leading-6">
            {content.Body}
          </span>
        ) : null}
      </div>
      {content.CtaLabel ? (
        <a {...anchorProps(content.CtaUrl)} {...pa('CtaLabel')} className="ml-btn mtr-btn-1 h-12 flex-none px-6">
          {content.CtaLabel}
        </a>
      ) : null}
    </div>
  );
}

// ── Search card ─────────────────────────────────────────────────────────────────────────────────────
export const MtrSearchCardContentType = contentType({
  key: 'MtrSearchCard',
  baseType: '_component',
  displayName: '[MTR] Find My Search',
  description: '"Find my" Station / Train / Ticket / Schedule search. Looks best in a white-card column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Heading: loc(10, 'Heading', 'e.g. Find my'),
    FindLabel: loc(20, 'Button Label', 'e.g. Find'),
    StationUrl: { type: 'url', displayName: 'Station Search Page', sortOrder: 30 },
    TrainUrl: { type: 'url', displayName: 'Train Search Page', sortOrder: 40 },
    TicketUrl: { type: 'url', displayName: 'Ticket Search Page', sortOrder: 50 },
    ScheduleUrl: { type: 'url', displayName: 'Schedule Search Page', sortOrder: 60 },
  },
});

function findOption(id: string, label: string, placeholder: string, url: MtrUrl): FindOption | null {
  const r = resolveUrl(url);
  return r ? { id, label, placeholder, action: r.href, external: r.external } : null;
}

export function MtrSearchCard({ content }: { content: ContentProps<typeof MtrSearchCardContentType> }) {
  const { pa } = getPreviewUtils(content);
  const options = [
    findOption('station', 'Station', 'Address, city or station', content.StationUrl),
    findOption('train', 'Train', 'Train number, e.g. 112', content.TrainUrl),
    findOption('ticket', 'Ticket', 'Ticket or pass, e.g. Day Pass', content.TicketUrl),
    findOption('schedule', 'Schedule', 'Line or station', content.ScheduleUrl),
  ].filter(Boolean) as FindOption[];
  return (
    <div {...pa(compositionNode(content))} className="min-w-0">
      <MtrFindSearch heading={content.Heading ?? 'Find my'} options={options} findLabel={content.FindLabel ?? 'Find'} />
    </div>
  );
}

// ── Existing item types, placed as elements ─────────────────────────────────────────────────────────

/** MtrCard as an element: card, tile or icon tile (style from the MtrCardDefault display template). */
export function MtrCardElement({ content, displaySettings }: { content: ContentProps<typeof MtrCardContentType>; displaySettings?: Partial<ContentProps<typeof MtrCardDisplayTemplate>> }) {
  const { pa } = getPreviewUtils(content);
  const card = content as unknown as Card;
  const style = displaySettings?.style ?? 'card';
  return (
    <div {...pa(compositionNode(content))} className="h-full">
      {style === 'tile' ? <TileItem card={card} /> : style === 'icon' ? <IconItem card={card} dark={false} /> : <CardItem card={card} />}
    </div>
  );
}

/** MtrStatItem as an element: a big number and its label, tone-aware (lime numbers on navy). */
export function MtrStatElement({ content }: { content: ContentProps<typeof MtrStatItemContentType> }) {
  const { pa } = getPreviewUtils(content);
  return (
    <div {...pa(compositionNode(content))} className="flex h-full flex-col gap-3 rounded-[20px] border border-[var(--mtr-card-bd)] bg-[var(--mtr-card)] p-6">
      <span {...pa('Value')} className="text-[44px] font-extrabold leading-none tracking-[-0.035em] text-[color:var(--mtr-stat)]">
        {content.Value}
      </span>
      <span {...pa('Label')} className="mtr-text text-base font-medium leading-snug">
        {content.Label}
      </span>
    </div>
  );
}

/** MtrSupportItem as an element: a contact card with a coloured top rule and round icon. */
export function MtrSupportElement({ content }: { content: ContentProps<typeof MtrSupportItemContentType> }) {
  const { pa } = getPreviewUtils(content);
  const color = lineColor(content.Accent, '#FFD700');
  const light = isLightAccent(content.Accent ?? 'yellow');
  return (
    <a
      {...anchorProps(content.Url)}
      {...pa(compositionNode(content))}
      className="relative flex h-full flex-col gap-3 overflow-hidden rounded-[20px] border border-ml-line bg-[linear-gradient(180deg,#fff_0%,#f7f9fc_100%)] px-6 pb-7 pt-8 text-ml-ink shadow-ml-card transition-all hover:-translate-y-1 hover:shadow-ml-lift"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-[120px] w-[120px] rounded-full opacity-25" style={{ background: color }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[20px] border-t-[6px]" style={{ borderTopColor: color }} />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full" style={{ background: color }}>
        <Icon name={content.Icon ?? 'phone'} size={28} strokeWidth={2} stroke={light ? '#003D73' : '#fff'} />
      </span>
      <span {...pa('Title')} className="text-[22px] font-extrabold tracking-[-0.02em] text-ml-navy">
        {content.Title}
      </span>
      {content.Body ? (
        <span {...pa('Body')} className="text-base font-medium leading-normal">
          {content.Body}
        </span>
      ) : null}
      {content.LinkLabel ? <span className="ml-arrow-link mt-auto">{content.LinkLabel} →</span> : null}
    </a>
  );
}
