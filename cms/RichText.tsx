import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { RichText as RichTextRenderer } from '@optimizely/cms-sdk/react/richText';

export const RichTextContentType = contentType({
  key: 'RichTextBlock',
  baseType: '_component',
  displayName: 'Rich Text (Prose)',
  description: 'Editorial narrative and formatted prose block.',
  compositionBehaviors: ['elementEnabled', 'sectionEnabled'],
  // Explicit on purpose: CLI v3 otherwise defaults a `_component` to mayContainTypes ['*'], which would
  // drift from the shared CMS type (pushed with []) and change it for every demo.
  mayContainTypes: [],
  properties: {
    Intent: {
      type: 'string',
      displayName: 'Intent Tag',
      description: 'High-level user intent (e.g., explore, evaluate, transact, compliance).',
      sortOrder: 1,
    },
    Audience: {
      type: 'string',
      displayName: 'Target Audience',
      description: 'Target audience segment (e.g., enterprise, smb, developer, c-suite).',
      sortOrder: 2,
    },
    Domain: {
      type: 'string',
      displayName: 'Domain / Vertical',
      description: 'Functional domain (e.g., security, cloud, governance, finance).',
      sortOrder: 3,
    },
    Geo: {
      type: 'string',
      displayName: 'Geo / Region',
      description: 'Geographic region or "global".',
      sortOrder: 4,
    },
    Body: {
      type: 'richText',
      displayName: 'Body',
      description: 'Formatted text content.',
      isLocalized: true,
      sortOrder: 10,
    },
  },
});

type Props = { content: ContentProps<typeof RichTextContentType> };

export default function RichText({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const block = (content as { __composition?: { key: string } }).__composition;

  // Inside a section column the section provides the band, so render just the text.
  if (block) {
    return (
      <div {...pa(block)} className="w-full">
        <div
          {...pa('Body')}
          className="prose max-w-none text-[17px] leading-relaxed prose-headings:font-extrabold prose-headings:tracking-[-0.025em] prose-h2:text-[32px] prose-h3:text-xl prose-a:font-bold prose-li:my-1"
        >
          <RichTextRenderer content={content.Body?.json} />
        </div>
      </div>
    );
  }

  return (
    <section {...pa(block)} className="w-full bg-white py-12 lg:py-16">
      <div
        {...pa('Body')}
        className="ml-container prose max-w-none text-[17px] leading-relaxed text-ml-ink prose-headings:font-extrabold prose-headings:tracking-[-0.025em] prose-headings:text-ml-navy prose-h2:text-[32px] prose-h3:text-xl prose-a:font-bold prose-a:text-ml-link prose-strong:text-ml-ink prose-li:my-1 [&>*]:max-w-[880px]"
      >
        <RichTextRenderer content={content.Body?.json} />
      </div>
    </section>
  );
}
