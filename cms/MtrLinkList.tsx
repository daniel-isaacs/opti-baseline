import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrLinkItemContentType } from './MtrItems';
import { anchorProps, backgroundClass, columnsClass, compositionNode } from './mtrShared';
import { Icon, SectionHeader } from './mtrUi';
import type { MtrLinkListDisplayTemplate } from './MtrDisplayTemplates';

/** Columns of link rows (related pages, documents, station lists, quick links), mockup style. */
export const MtrLinkListContentType = contentType({
  key: 'MtrLinkList',
  baseType: '_component',
  displayName: '[MTR] Link List',
  description: 'A section tag, heading and columns of links, each with optional meta line and description.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    Links: {
      type: 'array',
      displayName: 'Links',
      isLocalized: true,
      sortOrder: 50,
      items: { type: 'component', contentType: MtrLinkItemContentType },
    },
  },
});

type Props = {
  content: ContentProps<typeof MtrLinkListContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrLinkListDisplayTemplate>>;
};

export default function MtrLinkList({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const bg = backgroundClass(displaySettings?.background);
  const links = content.Links ?? [];

  return (
    <section {...pa(compositionNode(content))} className={`${bg.section} py-12 lg:py-20`}>
      <div className="ml-container">
        <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} dark={bg.dark} />
        <ul {...pa('Links')} className={`grid grid-cols-1 gap-3 ${columnsClass(displaySettings?.columns)}`}>
          {links.map((l, i) => (
            <li key={i}>
              <a
                {...anchorProps(l?.Url)}
                className={`group flex h-full items-center gap-4 rounded-2xl border px-5 py-4 transition-colors ${
                  bg.dark ? 'border-white/20 bg-white/[.06] hover:bg-white/[.12]' : 'border-ml-line bg-white hover:border-ml-mute-bd hover:bg-[#f7f9fc]'
                }`}
              >
                <span aria-hidden="true" className={`w-1 self-stretch rounded-full ${bg.dark ? 'bg-ml-yellow' : 'bg-ml-blue'}`} />
                <span className="flex flex-1 flex-col gap-1">
                  {l?.Meta ? <span className={`ml-label text-sm ${bg.dark ? 'text-ml-soft' : 'text-ml-muted'}`}>{l.Meta}</span> : null}
                  <span className={`text-base font-extrabold leading-snug ${bg.dark ? 'text-white' : 'text-ml-navy'}`}>{l?.Label}</span>
                  {l?.Description ? <span className={`text-sm font-medium ${bg.dark ? 'text-ml-soft' : 'text-ml-ink'}`}>{l.Description}</span> : null}
                </span>
                <Icon name="chevronRight" size={18} strokeWidth={2.4} className={`flex-none transition-transform group-hover:translate-x-1 ${bg.dark ? 'text-white' : 'text-ml-navy'}`} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
