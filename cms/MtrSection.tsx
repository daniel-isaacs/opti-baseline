import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { SectionFrame } from './mtrLayout';
import type { MtrSectionDisplayTemplate } from './MtrDisplayTemplates';

/**
 * A Metrolink Trains section: a full-width band that holds rows, each split into columns, each holding
 * elements (heading, image, buttons, card, text...). A section's own fields are never delivered to the page,
 * so it has none: background, spacing, content width and decoration are chosen in Visual Builder's style panel
 * (the MtrSectionDefault display template). Rendering lives in mtrLayout.tsx.
 *
 * A site-specific type rather than the shared BlankSection, so its style options do not appear on other
 * sites that share this CMS instance.
 */
export const MtrSectionContentType = contentType({
  key: 'MtrSection',
  baseType: '_section',
  displayName: '[MTR] Section',
  description: 'A full-width band holding rows and columns of elements. Background, spacing, width and decoration are style options.',
  properties: {},
});

type Props = {
  content: ContentProps<typeof MtrSectionContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrSectionDisplayTemplate>>;
};

export default function MtrSection({ content, displaySettings }: Props) {
  return <SectionFrame content={content as never} displaySettings={displaySettings as never} />;
}
