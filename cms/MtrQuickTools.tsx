import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrQuickToolContentType } from './MtrItems';
import { anchorProps, compositionNode, imageSrc } from './mtrShared';
import { Icon } from './mtrUi';

/**
 * Quick tools + station-to-station planner (ported). Restyled to the v2 mockup: a light
 * section with a white planner card (segmented day picker, pill button) beside navy
 * quick-tool tiles. The planner submits to the schedule page (Schedule Page URL) as a GET form.
 */
export const MtrQuickToolsContentType = contentType({
  key: 'MtrQuickTools',
  baseType: '_component',
  displayName: '[MTR] Quick Tools & Trip Planner',
  description: 'Quick-access tiles plus the station-to-station schedule planner.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Tools: {
      type: 'array',
      displayName: 'Quick Tools',
      isLocalized: true,
      sortOrder: 10,
      items: { type: 'component', contentType: MtrQuickToolContentType },
    },
    PlannerHeading: { type: 'string', displayName: 'Planner Heading', isLocalized: true, sortOrder: 20 },
    Stations: {
      type: 'array',
      displayName: 'Stations',
      description: 'Station names offered in the origin and destination lists.',
      sortOrder: 30,
      items: { type: 'string' },
    },
    ScheduleUrl: { type: 'url', displayName: 'Schedule Page URL', description: 'Where the planner form submits.', sortOrder: 40 },
    CtaLabel: { type: 'string', displayName: 'Button Label', isLocalized: true, sortOrder: 50 },
    FindStationLabel: { type: 'string', displayName: 'Find a Station Label', isLocalized: true, sortOrder: 60 },
    FindStationUrl: { type: 'url', displayName: 'Find a Station Link', sortOrder: 70 },
  },
});

type Props = { content: ContentProps<typeof MtrQuickToolsContentType> };

const DAYS = [
  { value: '0', label: 'Mon–Fri' },
  { value: '3', label: 'Sat' },
  { value: '4', label: 'Sun' },
];

const selectCls =
  'h-16 w-full cursor-pointer appearance-none rounded-[14px] border-[1.5px] border-ml-field bg-white px-5 pt-5 text-base font-semibold text-ml-ink outline-none hover:border-ml-blue focus:border-ml-blue';

export default function MtrQuickTools({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const tools = content.Tools ?? [];
  const stations = (content.Stations ?? []).filter(Boolean) as string[];
  const action = anchorProps(content.ScheduleUrl).href;

  return (
    <section {...pa(compositionNode(content))} className="bg-ml-mist py-10 lg:py-12">
      <div className="ml-container grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <form action={action} method="get" className="flex flex-col gap-4 rounded-[22px] bg-white p-6 shadow-ml-card lg:px-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 {...pa('PlannerHeading')} className="m-0 text-[22px] font-extrabold leading-8 tracking-[-0.02em]">
              {content.PlannerHeading ?? 'Station to station'}
            </h2>
            {content.FindStationLabel ? (
              <a {...anchorProps(content.FindStationUrl)} {...pa('FindStationLabel')} className="ml-arrow-link text-sm">
                {content.FindStationLabel} →
              </a>
            ) : null}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {(['origin', 'destination'] as const).map((name) => (
              <label key={name} className="relative block">
                <span className="pointer-events-none absolute left-5 top-2.5 text-sm font-medium text-ml-muted">{name === 'origin' ? 'From' : 'To'}</span>
                <select name={name} defaultValue="" className={selectCls}>
                  <option value="" disabled>
                    Station or city
                  </option>
                  {stations.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} strokeWidth={2.6} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ml-navy" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <fieldset className="ml-seg">
              <legend className="sr-only">Day of travel</legend>
              {DAYS.map((d, i) => (
                <label key={d.value} className="cursor-pointer has-[:checked]:bg-white has-[:checked]:shadow-ml-pill">
                  <input type="radio" name="day" value={d.value} defaultChecked={i === 0} className="sr-only" />
                  {d.label}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="ml-btn ml-btn-primary">
              {content.CtaLabel ?? 'Get schedule'}
              <Icon name="arrow" size={18} strokeWidth={2.6} />
            </button>
          </div>
        </form>

        <ul {...pa('Tools')} className="grid grid-cols-3 gap-3">
          {tools.map((t, i) => {
            const icon = imageSrc(t?.Icon);
            return (
              <li key={i}>
                <a
                  {...anchorProps(t?.Url)}
                  className="group relative flex h-full flex-col items-center justify-center gap-3 rounded-[22px] bg-ml-navy px-3 py-6 text-center transition-colors hover:bg-blue-800"
                >
                  {t?.Badge ? (
                    <span className="absolute right-3 top-3 rounded-full bg-ml-yellow px-2 py-0.5 text-xs font-extrabold text-ml-navy">{t.Badge}</span>
                  ) : null}
                  {icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={icon} alt="" className="h-11 w-11 object-contain" />
                  ) : null}
                  <span className="text-[15px] font-extrabold leading-tight text-white">{t?.Label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
