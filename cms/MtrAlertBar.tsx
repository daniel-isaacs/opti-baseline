import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrAlertItemContentType } from './MtrItems';
import { anchorProps, compositionNode } from './mtrShared';
import { Icon } from './mtrUi';

/** Service alerts: a rounded amber notice listing date, message and affected lines (mockup alert style). */
export const MtrAlertBarContentType = contentType({
  key: 'MtrAlertBar',
  baseType: '_component',
  displayName: '[MTR] Alert Bar',
  description: 'Stacked service alerts (date, message, lines affected) shown above the page content.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Alerts: {
      type: 'array',
      displayName: 'Alerts',
      isLocalized: true,
      sortOrder: 10,
      items: { type: 'component', contentType: MtrAlertItemContentType },
    },
  },
});

type Props = { content: ContentProps<typeof MtrAlertBarContentType> };

export default function MtrAlertBar({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const alerts = content.Alerts ?? [];
  if (!alerts.length) return null;

  return (
    <section {...pa(compositionNode(content))} aria-label="Service alerts" className="bg-white py-4 lg:py-6">
      <div className="ml-container">
        <ul {...pa('Alerts')} className="divide-y divide-[#f0d98a] overflow-hidden rounded-2xl border border-[#f0d98a] bg-[#FFF6CC]">
          {alerts.map((a, i) => (
            <li key={i}>
              <a {...anchorProps(a?.Link)} className="group flex items-start gap-3 px-5 py-3.5 text-[15px] leading-6 text-ml-ink">
                <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-ml-amber text-ml-navy">
                  <Icon name="bell" size={14} strokeWidth={2.4} />
                </span>
                <span className="flex-1">
                  {a?.Date ? <strong className="mr-1.5 font-extrabold text-ml-navy">{a.Date}</strong> : null}
                  <span className="font-medium group-hover:underline">{a?.Message}</span>
                  {a?.LinesAffected ? (
                    <span className="ml-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#7a5c00]">
                      Lines: {a.LinesAffected}
                    </span>
                  ) : null}
                </span>
                <Icon name="chevronRight" size={18} strokeWidth={2.4} className="mt-0.5 flex-none text-ml-navy" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
