import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';
import { MtrFaqItemContentType } from './MtrItems';
import { compositionNode } from './mtrShared';
import { Icon, SectionHeader } from './mtrUi';

/** Accordion of questions and answers in rounded rows (native <details>, no client JS). */
export const MtrFaqContentType = contentType({
  key: 'MtrFaq',
  baseType: '_component',
  displayName: '[MTR] FAQ',
  description: 'A section tag, heading and an accordion of questions with rich-text answers.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    Items: {
      type: 'array',
      displayName: 'Questions',
      isLocalized: true,
      sortOrder: 30,
      items: { type: 'component', contentType: MtrFaqItemContentType },
    },
  },
});

type Props = { content: ContentProps<typeof MtrFaqContentType> };

export default function MtrFaq({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const items = content.Items ?? [];

  return (
    <section {...pa(compositionNode(content))} id="faqs" className="scroll-mt-20 bg-white py-14 lg:py-24">
      <div className="ml-container grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} className="mb-0 self-start" />
        <div {...pa('Items')} className="flex flex-col gap-3">
          {items.map((q, i) => (
            <details key={i} className="group rounded-[20px] border border-ml-line bg-white transition-shadow open:shadow-ml-card">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-lg font-extrabold leading-snug text-ml-navy [&::-webkit-details-marker]:hidden">
                {q?.Question}
                <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-ml-wash text-ml-navy transition-transform group-open:rotate-180">
                  <Icon name="chevronDown" size={18} strokeWidth={2.6} />
                </span>
              </summary>
              <div className="ml-prose prose max-w-none px-6 pb-6 text-base prose-li:my-1">
                <RichTextRenderer content={q?.Answer?.json} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
