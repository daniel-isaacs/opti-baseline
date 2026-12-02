import { contentType } from '@optimizely/cms-sdk';

/**
 * Metrolink Trains item types: small `_component` types used ONLY as the items of
 * array properties on the Mtr* blocks (slides, cards, alerts, links, pins...). They
 * have no composition behaviors, so editors add them inline inside a block rather
 * than dropping them on a page. Their parent block renders them, so none of them
 * has its own React component.
 *
 * The first seven are ported from the Metrolink (Met*) reference build; the rest
 * back the v2 mockup sections (trip hero, schedules, ticket finder, events, support).
 *
 * `mayContainTypes: []` is explicit: CLI v3 otherwise defaults a `_component`
 * to ['*'], which drifts from what the CMS stores.
 */

/** Metrolink line / accent colour choices (keys map to hex in mtrShared.LINE_COLORS). */
export const LINE_COLOR_ENUM = [
  { value: 'av', displayName: 'Antelope Valley (green)' },
  { value: 'vc', displayName: 'Ventura County (amber)' },
  { value: 'oc', displayName: 'Orange County (orange)' },
  { value: 'riv', displayName: 'Riverside (purple)' },
  { value: 'sb', displayName: 'San Bernardino (red)' },
  { value: 'pv', displayName: '91/Perris Valley (blue)' },
  { value: 'ieoc', displayName: 'Inland Empire-Orange County (pink)' },
  { value: 'arrow', displayName: 'Arrow (grey)' },
  { value: 'navy', displayName: 'Navy' },
  { value: 'blue', displayName: 'Blue' },
  { value: 'sky', displayName: 'Sky' },
  { value: 'yellow', displayName: 'Yellow' },
  { value: 'lime', displayName: 'Lime' },
  { value: 'white', displayName: 'White' },
];

const color = (sortOrder: number, displayName = 'Colour', description?: string) => ({
  type: 'string' as const,
  displayName,
  ...(description ? { description } : {}),
  sortOrder,
  enum: LINE_COLOR_ENUM,
});

// ── Ported from the reference build ─────────────────────────────────────────────

export const MtrAlertItemContentType = contentType({
  key: 'MtrAlertItem',
  baseType: '_component',
  displayName: '[MTR] Alert Item',
  description: 'One service alert: date, message, affected lines and a details link.',
  mayContainTypes: [],
  properties: {
    Date: { type: 'string', displayName: 'Date', description: 'e.g. 12/1/2026', sortOrder: 10 },
    Message: { type: 'string', displayName: 'Message', isLocalized: true, sortOrder: 20 },
    LinesAffected: { type: 'string', displayName: 'Lines Affected', isLocalized: true, sortOrder: 30 },
    Link: { type: 'url', displayName: 'Details Link', sortOrder: 40 },
  },
});

export const MtrSlideContentType = contentType({
  key: 'MtrSlide',
  baseType: '_component',
  displayName: '[MTR] Slide',
  description: 'One hero carousel slide: image, heading, body and call to action.',
  mayContainTypes: [],
  properties: {
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Body: { type: 'string', displayName: 'Body', isLocalized: true, sortOrder: 20 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Image', description: 'Pick an image from the CMS media library.', sortOrder: 29 },
    ImageAlt: { type: 'string', displayName: 'Image Alt Text', isLocalized: true, sortOrder: 35 },
    CtaLabel: { type: 'string', displayName: 'CTA Label', isLocalized: true, sortOrder: 40 },
    CtaUrl: { type: 'url', displayName: 'CTA Link', sortOrder: 50 },
  },
});

export const MtrQuickToolContentType = contentType({
  key: 'MtrQuickTool',
  baseType: '_component',
  displayName: '[MTR] Quick Tool',
  description: 'A quick-access tile (Service Alerts, Train Map...) with an icon and optional badge.',
  mayContainTypes: [],
  properties: {
    Label: { type: 'string', displayName: 'Label', isLocalized: true, sortOrder: 10 },
    Icon: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Icon', description: 'Pick an image from the CMS media library.', sortOrder: 19 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 30 },
    Badge: { type: 'string', displayName: 'Badge', description: 'Optional count, e.g. 15', sortOrder: 40 },
  },
});

export const MtrCardContentType = contentType({
  key: 'MtrCard',
  baseType: '_component',
  displayName: '[MTR] Card',
  description: 'A teaser card: image, eyebrow, heading, short text and link. Optional round badge and accent marker. Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Eyebrow', isLocalized: true, sortOrder: 10 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 20 },
    Body: { type: 'string', displayName: 'Body', isLocalized: true, sortOrder: 30 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Image', description: 'Pick an image from the CMS media library.', sortOrder: 39 },
    ImageAlt: { type: 'string', displayName: 'Image Alt Text', isLocalized: true, sortOrder: 45 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 50 },
    CtaLabel: { type: 'string', displayName: 'CTA Label', description: 'Optional link text under the card body.', isLocalized: true, sortOrder: 60 },
    Accent: color(70, 'Accent', 'Colour of the small marker before the body line (e.g. the line colour).'),
    BadgeEyebrow: { type: 'string', displayName: 'Badge Eyebrow', description: 'Small line on the round badge, e.g. KIDS 5 & UNDER', isLocalized: true, sortOrder: 80 },
    Badge: { type: 'string', displayName: 'Badge', description: 'Big line on the round badge, e.g. RIDE FREE. Leave empty for no badge.', isLocalized: true, sortOrder: 90 },
  },
});

export const MtrLinkItemContentType = contentType({
  key: 'MtrLinkItem',
  baseType: '_component',
  displayName: '[MTR] Link Item',
  description: 'A text link with optional meta line (e.g. a date) and description. Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Label: { type: 'string', displayName: 'Label', isLocalized: true, sortOrder: 10 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 20 },
    Meta: { type: 'string', displayName: 'Meta', description: 'e.g. 19 November 2026', isLocalized: true, sortOrder: 30 },
    Description: { type: 'string', displayName: 'Description', isLocalized: true, sortOrder: 40 },
  },
});

export const MtrStatItemContentType = contentType({
  key: 'MtrStatItem',
  baseType: '_component',
  displayName: '[MTR] Stat Item',
  description: 'A headline number with a label, e.g. 59% / of riders travel across county lines. Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Value: { type: 'string', displayName: 'Value', isLocalized: true, sortOrder: 10 },
    Label: { type: 'string', displayName: 'Label', isLocalized: true, sortOrder: 20 },
  },
});

export const MtrFaqItemContentType = contentType({
  key: 'MtrFaqItem',
  baseType: '_component',
  displayName: '[MTR] FAQ Item',
  description: 'One question and answer. Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Question: { type: 'string', displayName: 'Question', isLocalized: true, sortOrder: 10 },
    Answer: { type: 'richText', displayName: 'Answer', isLocalized: true, sortOrder: 20 },
  },
});

// ── New for the v2 mockup sections ──────────────────────────────────────────────

export const MtrMapPinContentType = contentType({
  key: 'MtrMapPin',
  baseType: '_component',
  displayName: '[MTR] Map Pin',
  description: 'A labelled stop on the hero line map, e.g. "Poppy fields / Lancaster / Antelope Valley Line".',
  mayContainTypes: [],
  properties: {
    Label: { type: 'string', displayName: 'Label', description: 'e.g. Poppy fields', isLocalized: true, sortOrder: 10 },
    Station: { type: 'string', displayName: 'Station', description: 'Station name; picking the pin fills the planner "To" field.', sortOrder: 20 },
    Place: { type: 'string', displayName: 'Place', description: 'Short place name under the label, e.g. Lancaster', isLocalized: true, sortOrder: 30 },
    Line: { type: 'string', displayName: 'Line', description: 'e.g. Antelope Valley Line', isLocalized: true, sortOrder: 40 },
    Color: color(50, 'Line Colour'),
    PosX: { type: 'float', displayName: 'X position (%)', description: 'Horizontal position on the map, 0-100.', minimum: 0, maximum: 100, sortOrder: 60 },
    PosY: { type: 'float', displayName: 'Y position (%)', description: 'Vertical position on the map, 0-100.', minimum: 0, maximum: 100, sortOrder: 70 },
    Side: {
      type: 'string',
      displayName: 'Label Side',
      sortOrder: 80,
      enum: [
        { value: 'right', displayName: 'Right of the dot' },
        { value: 'left', displayName: 'Left of the dot' },
        { value: 'top', displayName: 'Above the dot' },
        { value: 'below', displayName: 'Below-left of the dot' },
      ],
    },
  },
});

export const MtrDayTripContentType = contentType({
  key: 'MtrDayTrip',
  baseType: '_component',
  displayName: '[MTR] Day Trip',
  description: 'One "Day trip ideas" entry: sight, station, note, travel time and a Buy ticket link.',
  mayContainTypes: [],
  properties: {
    Title: { type: 'string', displayName: 'Sight', description: 'e.g. Beach & pier', isLocalized: true, sortOrder: 10 },
    Station: { type: 'string', displayName: 'Station', description: 'e.g. San Clemente Pier', sortOrder: 20 },
    Note: { type: 'string', displayName: 'Note', description: 'e.g. Steps from the platform', isLocalized: true, sortOrder: 30 },
    Duration: { type: 'string', displayName: 'Travel Time', description: 'e.g. 1h 25m from Union Station', isLocalized: true, sortOrder: 40 },
    Color: color(50, 'Line Colour'),
    LineName: { type: 'string', displayName: 'Line', description: 'Used by the line filter, e.g. Orange County', isLocalized: true, sortOrder: 55 },
    Url: { type: 'url', displayName: 'Buy Ticket Link', sortOrder: 60 },
  },
});

export const MtrLineItemContentType = contentType({
  key: 'MtrLineItem',
  baseType: '_component',
  displayName: '[MTR] Line',
  description: 'A Metrolink line in the schedules list: name, end stations, colour and schedule link.',
  mayContainTypes: [],
  properties: {
    Name: { type: 'string', displayName: 'Line Name', description: 'e.g. Antelope Valley Line', isLocalized: true, sortOrder: 10 },
    Route: { type: 'string', displayName: 'Route', description: 'e.g. L.A. Union Station ↔ Lancaster', isLocalized: true, sortOrder: 20 },
    Color: color(30, 'Line Colour'),
    Url: { type: 'url', displayName: 'Schedule Link', sortOrder: 40 },
    Note: { type: 'string', displayName: 'Note', description: 'Optional badge, e.g. Partial closure this weekend', isLocalized: true, sortOrder: 50 },
  },
});

export const MtrTicketOptionContentType = contentType({
  key: 'MtrTicketOption',
  baseType: '_component',
  displayName: '[MTR] Ticket Option',
  description: 'One answer to "Which ticket is right for you?" and the pass it recommends.',
  mayContainTypes: [],
  properties: {
    Label: { type: 'string', displayName: 'Label', description: 'e.g. A day out', isLocalized: true, sortOrder: 10 },
    Sublabel: { type: 'string', displayName: 'Sublabel', description: 'e.g. Weekend or day trip', isLocalized: true, sortOrder: 20 },
    Icon: {
      type: 'string',
      displayName: 'Icon',
      sortOrder: 30,
      enum: [
        { value: 'arrow', displayName: 'Arrow (one trip)' },
        { value: 'sun', displayName: 'Sun (day out)' },
        { value: 'calendar', displayName: 'Calendar (a few days)' },
        { value: 'train', displayName: 'Train (every weekday)' },
      ],
    },
    Accent: color(40, 'Accent'),
    PassName: { type: 'string', displayName: 'Recommended Pass', description: 'e.g. SoCal Day Pass', isLocalized: true, sortOrder: 50 },
    Price: { type: 'string', displayName: 'Price', description: 'e.g. $12', isLocalized: true, sortOrder: 60 },
    PriceNote: { type: 'string', displayName: 'Price Note', description: 'e.g. weekends & holidays · $19 weekdays', isLocalized: true, sortOrder: 70 },
    Details: { type: 'richText', displayName: 'Highlights', description: 'A short bulleted list (shown with green ticks).', isLocalized: true, sortOrder: 80 },
    LinkLabel: { type: 'string', displayName: 'Link Label', description: 'e.g. About the Day Pass', isLocalized: true, sortOrder: 90 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 100 },
  },
});

export const MtrDiscountContentType = contentType({
  key: 'MtrDiscount',
  baseType: '_component',
  displayName: '[MTR] Discount',
  description: 'A discount chip: value and who qualifies, e.g. 50% off / Seniors 65+.',
  mayContainTypes: [],
  properties: {
    Value: { type: 'string', displayName: 'Value', description: 'e.g. 50% off', isLocalized: true, sortOrder: 10 },
    Label: { type: 'string', displayName: 'Who', description: 'e.g. Seniors 65+', isLocalized: true, sortOrder: 20 },
  },
});

export const MtrEventItemContentType = contentType({
  key: 'MtrEventItem',
  baseType: '_component',
  displayName: '[MTR] Event',
  description: 'A dated event with the line that serves it, e.g. NOV 15 / Daisy Chain Fields. Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Month: { type: 'string', displayName: 'Month', description: 'e.g. NOV', isLocalized: true, sortOrder: 10 },
    Day: { type: 'string', displayName: 'Day', description: 'e.g. 15', sortOrder: 20 },
    Title: { type: 'string', displayName: 'Title', isLocalized: true, sortOrder: 30 },
    Meta: { type: 'string', displayName: 'Service Note', description: 'e.g. Antelope Valley Line · extra weekend trains', isLocalized: true, sortOrder: 40 },
    Color: color(50, 'Line Colour'),
    LinkLabel: { type: 'string', displayName: 'Link Label', description: 'e.g. Plan this trip', isLocalized: true, sortOrder: 60 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 70 },
  },
});

export const MtrSupportItemContentType = contentType({
  key: 'MtrSupportItem',
  baseType: '_component',
  displayName: '[MTR] Support Option',
  description: 'A customer-service card: icon, title, text and a link (Call us, Chat, Lost & found, FAQs). Also usable as an element in a section column.',
  compositionBehaviors: ['elementEnabled'],
  mayContainTypes: [],
  properties: {
    Title: { type: 'string', displayName: 'Title', isLocalized: true, sortOrder: 10 },
    Body: { type: 'string', displayName: 'Text', isLocalized: true, sortOrder: 20 },
    Icon: {
      type: 'string',
      displayName: 'Icon',
      sortOrder: 30,
      enum: [
        { value: 'phone', displayName: 'Phone' },
        { value: 'chat', displayName: 'Chat bubble' },
        { value: 'box', displayName: 'Box (lost & found)' },
        { value: 'question', displayName: 'Question mark' },
        { value: 'shield', displayName: 'Shield' },
        { value: 'mail', displayName: 'Mail' },
      ],
    },
    Accent: color(40, 'Accent'),
    LinkLabel: { type: 'string', displayName: 'Link Label', description: 'e.g. Call now', isLocalized: true, sortOrder: 50 },
    Url: { type: 'url', displayName: 'Link', sortOrder: 60 },
  },
});
