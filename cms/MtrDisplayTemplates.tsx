import { displayTemplate } from '@optimizely/cms-sdk';

/**
 * Metrolink Trains display templates: the style choices for the Mtr* blocks, shown in
 * Visual Builder's style panel (not mixed into the content fields). One default
 * template per block, each targeting that content type. Ported from the Metrolink
 * (Met*) reference build; the card grid gains the `feature` variant (the v2 mockup's
 * destinations mosaic) and an `accent` setting for its section tag colour.
 *
 * Choice keys are plain words (two/three/four), not digits. Keep this file free
 * of next/* and icon imports (cms:align rule L3: the CLI bundles it).
 */

// `editor` is declared `as const` on purpose: the SDK only infers a setting's type (the union of its
// choice keys) when the editor is the literal 'select'; a plain string makes it `never`.
const background = (sortOrder: number) => ({
  displayName: 'Background',
  editor: 'select' as const,
  sortOrder,
  choices: {
    white: { displayName: 'White', sortOrder: 1 },
    mist: { displayName: 'Light grey-blue', sortOrder: 2 },
    wash: { displayName: 'Light blue', sortOrder: 3 },
    navy: { displayName: 'Navy', sortOrder: 4 },
  },
});

const columns = (sortOrder: number) => ({
  displayName: 'Columns',
  editor: 'select' as const,
  sortOrder,
  choices: {
    two: { displayName: '2 columns', sortOrder: 1 },
    three: { displayName: '3 columns', sortOrder: 2 },
    four: { displayName: '4 columns', sortOrder: 3 },
  },
});

const accent = (sortOrder: number) => ({
  displayName: 'Tag Colour',
  editor: 'select' as const,
  sortOrder,
  choices: {
    yellow: { displayName: 'Yellow', sortOrder: 1 },
    sky: { displayName: 'Sky blue', sortOrder: 2 },
    lime: { displayName: 'Lime', sortOrder: 3 },
  },
});

export const MtrCardGridDisplayTemplate = displayTemplate({
  key: 'MtrCardGridDefault',
  displayName: '[MTR] Card Grid',
  isDefault: true,
  contentType: 'MtrCardGrid',
  settings: {
    variant: {
      displayName: 'Card Style',
      editor: 'select' as const,
      sortOrder: 10,
      choices: {
        card: { displayName: 'Card (image, text, link)', sortOrder: 1 },
        feature: { displayName: 'Feature mosaic (first card large)', sortOrder: 2 },
        tile: { displayName: 'Tile (image with title band)', sortOrder: 3 },
        icon: { displayName: 'Icon tile', sortOrder: 4 },
      },
    },
    columns: columns(20),
    background: background(30),
    accent: accent(40),
  },
});

export const MtrLinkListDisplayTemplate = displayTemplate({
  key: 'MtrLinkListDefault',
  displayName: '[MTR] Link List',
  isDefault: true,
  contentType: 'MtrLinkList',
  settings: {
    columns: columns(10),
    background: background(20),
  },
});

export const MtrMediaTextDisplayTemplate = displayTemplate({
  key: 'MtrMediaTextDefault',
  displayName: '[MTR] Media & Text',
  isDefault: true,
  contentType: 'MtrMediaText',
  settings: {
    imagePosition: {
      displayName: 'Image Position',
      editor: 'select' as const,
      sortOrder: 10,
      choices: {
        left: { displayName: 'Left', sortOrder: 1 },
        right: { displayName: 'Right', sortOrder: 2 },
      },
    },
    background: background(20),
  },
});

export const MtrPageHeaderDisplayTemplate = displayTemplate({
  key: 'MtrPageHeaderDefault',
  displayName: '[MTR] Page Header',
  isDefault: true,
  contentType: 'MtrPageHeader',
  settings: {
    imagePosition: {
      displayName: 'Image Position',
      editor: 'select' as const,
      sortOrder: 10,
      choices: {
        right: { displayName: 'Right', sortOrder: 1 },
        left: { displayName: 'Left', sortOrder: 2 },
      },
    },
  },
});

export const MtrStatsDisplayTemplate = displayTemplate({
  key: 'MtrStatsDefault',
  displayName: '[MTR] Stats',
  isDefault: true,
  contentType: 'MtrStats',
  settings: {
    background: background(10),
  },
});

export const MtrCtaBannerDisplayTemplate = displayTemplate({
  key: 'MtrCtaBannerDefault',
  displayName: '[MTR] CTA Banner',
  isDefault: true,
  contentType: 'MtrCtaBanner',
  settings: {
    theme: {
      displayName: 'Theme',
      editor: 'select' as const,
      sortOrder: 10,
      choices: {
        yellow: { displayName: 'Yellow', sortOrder: 1 },
        blue: { displayName: 'Blue', sortOrder: 2 },
        navy: { displayName: 'Navy', sortOrder: 3 },
      },
    },
  },
});

// ── Visual Builder layout: section > row > column > element ─────────────────────────────────────────
// Choice keys are camelCase words (no digits or hyphens). `select()` builds a setting from [key, label] pairs.
const select = (displayName: string, sortOrder: number, choices: [string, string][]) => ({
  displayName,
  editor: 'select' as const,
  sortOrder,
  choices: Object.fromEntries(choices.map(([key, label], i) => [key, { displayName: label, sortOrder: i + 1 }])),
});

/** Section: the band. Its own fields are never delivered to the page, so everything is a style setting. */
export const MtrSectionDisplayTemplate = displayTemplate({
  key: 'MtrSectionDefault',
  displayName: '[MTR] Section',
  isDefault: true,
  contentType: 'MtrSection',
  settings: {
    background: select('Background', 10, [
      ['white', 'White'],
      ['mist', 'Light grey-blue'],
      ['wash', 'Light blue'],
      ['navy', 'Navy'],
      ['deep', 'Deep navy'],
    ]),
    spacing: select('Vertical spacing', 20, [
      ['standard', 'Standard'],
      ['compact', 'Compact'],
      ['spacious', 'Spacious'],
      ['none', 'None'],
    ]),
    width: select('Content width', 30, [
      ['container', 'Page width'],
      ['narrow', 'Narrow text column'],
      ['full', 'Full bleed (no side gutter)'],
    ]),
    decoration: select('Decoration', 40, [
      ['none', 'None'],
      ['rings', 'Rings'],
      ['circle', 'Yellow circle'],
    ]),
  },
});

/**
 * Row and column templates target ALL rows / columns on the CMS instance (a row has no content type of its
 * own), so they are NOT the default: editors opt in per row / column, and no other site's rows change.
 */
export const MtrRowDisplayTemplate = displayTemplate({
  key: 'MtrRowDefault',
  displayName: '[MTR] Row',
  isDefault: false,
  nodeType: 'row',
  settings: {
    split: select('Column widths', 10, [
      ['equal', 'Equal'],
      ['firstWide', 'First column wider'],
      ['lastWide', 'Last column wider'],
      ['firstNarrow', 'First column narrower'],
    ]),
    gap: select('Gap between columns', 20, [
      ['standard', 'Standard'],
      ['compact', 'Compact'],
      ['wide', 'Wide'],
    ]),
    align: select('Vertical alignment', 30, [
      ['stretch', 'Stretch (equal height)'],
      ['start', 'Top'],
      ['center', 'Centre'],
    ]),
    collapse: select('Stack columns', 40, [
      ['auto', 'Automatic'],
      ['phone', 'On phones'],
      ['tablet', 'On phones and tablets'],
    ]),
  },
});

export const MtrColumnDisplayTemplate = displayTemplate({
  key: 'MtrColumnDefault',
  displayName: '[MTR] Column',
  isDefault: false,
  nodeType: 'column',
  settings: {
    surface: select('Surface', 10, [
      ['none', 'None'],
      ['card', 'White card'],
      ['wash', 'Light blue panel'],
      ['navy', 'Navy panel'],
    ]),
    padding: select('Padding', 20, [
      ['standard', 'Standard'],
      ['none', 'None'],
      ['spacious', 'Spacious'],
    ]),
    valign: select('Content position', 30, [
      ['top', 'Top'],
      ['center', 'Middle'],
      ['bottom', 'Bottom'],
    ]),
  },
});

/** Card used as an element in a column (the same type also feeds the Card Grid). */
export const MtrCardDisplayTemplate = displayTemplate({
  key: 'MtrCardDefault',
  displayName: '[MTR] Card',
  isDefault: true,
  contentType: 'MtrCard',
  settings: {
    style: select('Card style', 10, [
      ['card', 'Card (image, text, link)'],
      ['tile', 'Tile (image with title band)'],
      ['icon', 'Icon tile'],
    ]),
  },
});

export const MtrHeadingDisplayTemplate = displayTemplate({
  key: 'MtrHeadingDefault',
  displayName: '[MTR] Heading',
  isDefault: true,
  contentType: 'MtrHeading',
  settings: {
    tagColor: select('Tag colour', 10, [
      ['yellow', 'Yellow'],
      ['sky', 'Sky blue'],
      ['lime', 'Lime'],
    ]),
    size: select('Heading size', 20, [
      ['large', 'Large'],
      ['medium', 'Medium'],
    ]),
  },
});

export const MtrImageDisplayTemplate = displayTemplate({
  key: 'MtrImageDefault',
  displayName: '[MTR] Image',
  isDefault: true,
  contentType: 'MtrImage',
  settings: {
    aspect: select('Shape', 10, [
      ['fourByThree', 'Standard (4:3)'],
      ['sixteenByTen', 'Wide (16:10)'],
      ['threeByTwo', 'Landscape (3:2)'],
      ['square', 'Square'],
    ]),
  },
});

export const MtrButtonsDisplayTemplate = displayTemplate({
  key: 'MtrButtonsDefault',
  displayName: '[MTR] Buttons',
  isDefault: true,
  contentType: 'MtrButtons',
  settings: {
    align: select('Alignment', 10, [
      ['start', 'Left'],
      ['center', 'Centre'],
    ]),
  },
});

/** News Feed block: how the stories are laid out, and the band behind them. */
export const MtrNewsFeedDisplayTemplate = displayTemplate({
  key: 'MtrNewsFeedDefault',
  displayName: '[MTR] News Feed',
  isDefault: true,
  contentType: 'MtrNewsFeed',
  settings: {
    layout: select('Layout', 10, [
      ['grid', 'Cards (top story, then a grid)'],
      ['list', 'Compact list'],
    ]),
    background: select('Background', 20, [
      ['white', 'White'],
      ['mist', 'Light grey-blue'],
      ['wash', 'Light blue'],
    ]),
  },
});

/** Every display template, for registry.ts. */
export const mtrDisplayTemplates = [
  MtrCardGridDisplayTemplate,
  MtrLinkListDisplayTemplate,
  MtrMediaTextDisplayTemplate,
  MtrPageHeaderDisplayTemplate,
  MtrStatsDisplayTemplate,
  MtrCtaBannerDisplayTemplate,
  MtrSectionDisplayTemplate,
  MtrRowDisplayTemplate,
  MtrColumnDisplayTemplate,
  MtrCardDisplayTemplate,
  MtrHeadingDisplayTemplate,
  MtrImageDisplayTemplate,
  MtrButtonsDisplayTemplate,
  MtrNewsFeedDisplayTemplate,
];
