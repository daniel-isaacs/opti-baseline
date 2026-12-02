import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { anchorProps, compositionNode, resolveUrl, type MtrUrl } from './mtrShared';
import { Icon } from './mtrUi';
import MtrFindSearch, { type FindOption } from './mtrFindBar.client';

/**
 * "Find my" bar from the v2 mockup: a white search card (Station / Train / Ticket /
 * Schedule) beside the navy "Get alerts for your lines" sign-up card, on #F2F6FB.
 */
export const MtrFindBarContentType = contentType({
  key: 'MtrFindBar',
  baseType: '_component',
  displayName: '[MTR] Find Bar & Alerts',
  description: '"Find my" Station / Train / Ticket / Schedule search next to an alerts sign-up card.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Heading: { type: 'string', displayName: 'Search Heading', description: 'e.g. Find my', isLocalized: true, sortOrder: 10 },
    FindLabel: { type: 'string', displayName: 'Button Label', description: 'e.g. Find', isLocalized: true, sortOrder: 20 },
    StationUrl: { type: 'url', displayName: 'Station Search Page', sortOrder: 30 },
    TrainUrl: { type: 'url', displayName: 'Train Search Page', sortOrder: 40 },
    TicketUrl: { type: 'url', displayName: 'Ticket Search Page', sortOrder: 50 },
    ScheduleUrl: { type: 'url', displayName: 'Schedule Search Page', sortOrder: 60 },
    AlertHeading: { type: 'string', displayName: 'Alerts Heading', description: 'e.g. Get alerts for your lines', isLocalized: true, sortOrder: 70 },
    AlertBody: { type: 'string', displayName: 'Alerts Text', isLocalized: true, sortOrder: 80 },
    AlertCtaLabel: { type: 'string', displayName: 'Alerts Button Label', description: 'e.g. Sign up', isLocalized: true, sortOrder: 90 },
    AlertUrl: { type: 'url', displayName: 'Alerts Sign-up Link', sortOrder: 100 },
  },
});

type Props = { content: ContentProps<typeof MtrFindBarContentType> };

function option(id: string, label: string, placeholder: string, url: MtrUrl): FindOption | null {
  const r = resolveUrl(url);
  return r ? { id, label, placeholder, action: r.href, external: r.external } : null;
}

export default function MtrFindBar({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const options = [
    option('station', 'Station', 'Address, city or station', content.StationUrl),
    option('train', 'Train', 'Train number, e.g. 112', content.TrainUrl),
    option('ticket', 'Ticket', 'Ticket or pass, e.g. Day Pass', content.TicketUrl),
    option('schedule', 'Schedule', 'Line or station', content.ScheduleUrl),
  ].filter(Boolean) as FindOption[];

  return (
    <section {...pa(compositionNode(content))} aria-label="Find" className="bg-ml-mist py-10 lg:py-12">
      <div className="ml-container grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div {...pa('Heading')} className="min-w-0 rounded-[22px] bg-white px-5 py-6 shadow-ml-card sm:px-7">
          <MtrFindSearch heading={content.Heading ?? 'Find my'} options={options} findLabel={content.FindLabel ?? 'Find'} />
        </div>
        <div className="relative flex min-w-0 flex-col items-start gap-5 overflow-hidden rounded-[22px] bg-ml-navy px-6 py-6 text-white sm:flex-row sm:items-center sm:px-7">
          <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-ml-blue opacity-50" />
          <span aria-hidden="true" className="relative flex h-14 w-14 flex-none items-center justify-center rounded-full bg-ml-lime text-ml-navy">
            <Icon name="bell" size={26} strokeWidth={2.2} />
          </span>
          <div className="relative flex flex-1 flex-col gap-1">
            <span {...pa('AlertHeading')} className="text-xl font-extrabold leading-7">
              {content.AlertHeading}
            </span>
            {content.AlertBody ? (
              <span {...pa('AlertBody')} className="text-base font-medium leading-6 text-ml-soft">
                {content.AlertBody}
              </span>
            ) : null}
          </div>
          {content.AlertCtaLabel ? (
            <a {...anchorProps(content.AlertUrl)} {...pa('AlertCtaLabel')} className="ml-btn ml-btn-white relative h-12 flex-none px-6">
              {content.AlertCtaLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
