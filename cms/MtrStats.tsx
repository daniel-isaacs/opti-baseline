import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrStatItemContentType } from './MtrItems';
import { backgroundClass, compositionNode } from './mtrShared';
import { SectionHeader } from './mtrUi';
import type { MtrStatsDisplayTemplate } from './MtrDisplayTemplates';

/** Big-number statistics band (navy by default, lime numbers), e.g. "59% of riders travel across county lines". */
export const MtrStatsContentType = contentType({
  key: 'MtrStats',
  baseType: '_component',
  displayName: '[MTR] Stats',
  description: 'A section tag, heading, intro and a row of headline numbers with labels.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    Stats: {
      type: 'array',
      displayName: 'Stats',
      isLocalized: true,
      sortOrder: 40,
      items: { type: 'component', contentType: MtrStatItemContentType },
    },
  },
});

type Props = {
  content: ContentProps<typeof MtrStatsContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrStatsDisplayTemplate>>;
};

export default function MtrStats({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const bg = backgroundClass(displaySettings?.background ?? 'navy');
  const stats = content.Stats ?? [];

  return (
    <section {...pa(compositionNode(content))} className={`relative overflow-hidden ${bg.section} py-14 lg:py-20`}>
      {bg.dark ? (
        <span aria-hidden="true" className="pointer-events-none absolute -right-40 -top-56 h-[560px] w-[560px] rounded-full border-[56px] border-[rgba(142,185,239,.10)]" />
      ) : null}
      <div className="ml-container relative">
        <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} dark={bg.dark} tag="ml-tag ml-tag-lime" />
        <ul {...pa('Stats')} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <li
              key={i}
              className={`flex flex-col gap-3 rounded-[20px] p-6 ${bg.dark ? 'border border-white/15 bg-white/[.08]' : 'border border-ml-line bg-white shadow-ml-card'}`}
            >
              <span className={`text-[44px] font-extrabold leading-none tracking-[-0.035em] ${bg.dark ? 'text-ml-lime' : 'text-ml-navy'}`}>{s?.Value}</span>
              <span className={`text-base font-medium leading-snug ${bg.dark ? 'text-ml-soft' : 'text-ml-ink'}`}>{s?.Label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
