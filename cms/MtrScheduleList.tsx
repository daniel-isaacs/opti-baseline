import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrLineItemContentType, MtrLinkItemContentType } from './MtrItems';
import { anchorProps, compositionNode, lineColor, resolveUrl } from './mtrShared';
import { Icon, SectionHeader } from './mtrUi';
import MtrScheduleLines, { type ScheduleLine } from './mtrScheduleList.client';

/**
 * "Train schedules" from the v2 mockup: a holiday / service notice, the Mon–Fri / Sat / Sun
 * picker and every line with its colour bar and end stations, plus schedule links
 * (full schedules, PDF timetable, holiday schedules, Amtrak).
 */
export const MtrScheduleListContentType = contentType({
  key: 'MtrScheduleList',
  baseType: '_component',
  displayName: '[MTR] Train Schedules',
  description: 'Service notice, day picker and the list of lines with schedule links.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. SCHEDULES', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    NoticeTitle: { type: 'string', displayName: 'Notice Title', description: 'e.g. Thanksgiving, Thu–Fri, Nov 26–27', isLocalized: true, sortOrder: 30 },
    NoticeBody: { type: 'string', displayName: 'Notice Text', isLocalized: true, sortOrder: 40 },
    Lines: { type: 'array', displayName: 'Lines', isLocalized: true, sortOrder: 50, items: { type: 'component', contentType: MtrLineItemContentType } },
    Links: { type: 'array', displayName: 'Schedule Links', isLocalized: true, sortOrder: 60, items: { type: 'component', contentType: MtrLinkItemContentType } },
  },
});

type Props = { content: ContentProps<typeof MtrScheduleListContentType> };

const LINK_ICONS = ['note', 'doc', 'calendar', 'external'];

export default function MtrScheduleList({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const lines: ScheduleLine[] = (content.Lines ?? []).filter(Boolean).map((l) => {
    const r = resolveUrl(l?.Url);
    return { name: l?.Name ?? '', route: l?.Route ?? '', color: lineColor(l?.Color), href: r?.href ?? '#', external: r?.external ?? false, note: l?.Note ?? '' };
  });
  const links = content.Links ?? [];

  return (
    <section {...pa(compositionNode(content))} className="bg-white py-14 lg:py-24">
      <div className="ml-container grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} tag="ml-tag ml-tag-lime" className="mb-0" />
          {links.length ? (
            <ul {...pa('Links')} className="flex flex-col gap-2">
              {links.map((l, i) => (
                <li key={i}>
                  <a {...anchorProps(l?.Url)} className="group flex items-center gap-3 rounded-xl px-1 py-2 text-base font-bold text-ml-link">
                    <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-ml-wash text-ml-navy">
                      <Icon name={LINK_ICONS[i % LINK_ICONS.length]} size={18} strokeWidth={2.2} />
                    </span>
                    <span className="underline-offset-4 group-hover:underline">{l?.Label}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="flex flex-col gap-4 rounded-[24px] border border-ml-line bg-white p-5 shadow-ml-card sm:p-7">
          {content.NoticeTitle || content.NoticeBody ? (
            <div role="note" className="flex gap-3 rounded-[14px] bg-ml-wash px-4 py-3">
              <Icon name="note" size={20} strokeWidth={2} className="mt-0.5 flex-none text-ml-navy" />
              <span className="flex flex-col gap-1 text-sm font-medium leading-5 text-ml-ink">
                {content.NoticeTitle ? (
                  <strong {...pa('NoticeTitle')} className="font-bold text-ml-navy">
                    {content.NoticeTitle}
                  </strong>
                ) : null}
                {content.NoticeBody ? <span {...pa('NoticeBody')}>{content.NoticeBody}</span> : null}
              </span>
            </div>
          ) : null}
          <div {...pa('Lines')}>
            <MtrScheduleLines lines={lines} />
          </div>
        </div>
      </div>
    </section>
  );
}
