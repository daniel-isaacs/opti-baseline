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

/** Every display template, for registry.ts. */
export const mtrDisplayTemplates = [
  MtrCardGridDisplayTemplate,
  MtrLinkListDisplayTemplate,
  MtrMediaTextDisplayTemplate,
  MtrPageHeaderDisplayTemplate,
  MtrStatsDisplayTemplate,
  MtrCtaBannerDisplayTemplate,
];
