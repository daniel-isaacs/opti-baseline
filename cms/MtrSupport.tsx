import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrSupportItemContentType } from './MtrItems';
import { anchorProps, compositionNode, isLightAccent, lineColor } from './mtrShared';
import { Icon, SectionHeader } from './mtrUi';

/**
 * "We're here to help." from the v2 mockup: tag, heading and intro with the navy
 * Safety & Security number card on the left; four contact cards (coloured top rule,
 * corner circle, round icon, title, text, arrow link) on the right.
 */
export const MtrSupportContentType = contentType({
  key: 'MtrSupport',
  baseType: '_component',
  displayName: '[MTR] Customer Support',
  description: 'Customer service heading, emergency number card and contact option cards.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. CUSTOMER SERVICE', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    EmergencyLabel: { type: 'string', displayName: 'Emergency Label', description: 'e.g. SAFETY & SECURITY', isLocalized: true, sortOrder: 30 },
    EmergencyNumber: { type: 'string', displayName: 'Emergency Number', description: 'e.g. 866-640-5190', sortOrder: 40 },
    EmergencyNote: { type: 'string', displayName: 'Emergency Note', isLocalized: true, sortOrder: 50 },
    EmergencyUrl: { type: 'url', displayName: 'Emergency Link', description: 'e.g. sms:8666405190 or tel:8666405190', sortOrder: 60 },
    Items: { type: 'array', displayName: 'Contact Options', isLocalized: true, sortOrder: 70, items: { type: 'component', contentType: MtrSupportItemContentType } },
  },
});

type Props = { content: ContentProps<typeof MtrSupportContentType> };

export default function MtrSupport({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const items = content.Items ?? [];
  const emergencyHref = anchorProps(content.EmergencyUrl).href !== '#' ? anchorProps(content.EmergencyUrl).href : `tel:${(content.EmergencyNumber ?? '').replace(/\D/g, '')}`;

  return (
    <section {...pa(compositionNode(content))} className="bg-white pb-14 pt-12 lg:pb-24 lg:pt-12">
      <div className="ml-container grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-12">
        <div className="flex flex-col gap-4">
          <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} className="mb-0" />
          {content.EmergencyNumber ? (
            <a href={emergencyHref} className="flex flex-col gap-1 self-start rounded-2xl bg-ml-navy px-5 py-4 text-white transition-colors hover:bg-[#002a50]">
              <span {...pa('EmergencyLabel')} className="ml-label text-ml-yellow">
                {content.EmergencyLabel}
              </span>
              <strong {...pa('EmergencyNumber')} className="text-[22px] font-extrabold tracking-[.04em] [font-variant-numeric:tabular-nums]">
                {content.EmergencyNumber}
              </strong>
              {content.EmergencyNote ? (
                <span {...pa('EmergencyNote')} className="text-base font-medium">
                  {content.EmergencyNote}
                </span>
              ) : null}
            </a>
          ) : null}
        </div>
        <ul {...pa('Items')} className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((it, i) => {
            const c = lineColor(it?.Accent, '#FFD700');
            const light = isLightAccent(it?.Accent ?? 'yellow');
            return (
              <li key={i}>
                <a
                  {...anchorProps(it?.Url)}
                  className="relative flex h-full flex-col gap-3 overflow-hidden rounded-[20px] border border-ml-line bg-[linear-gradient(180deg,#fff_0%,#f7f9fc_100%)] px-6 pb-7 pt-8 text-ml-ink shadow-ml-card transition-all hover:-translate-y-1 hover:shadow-ml-lift"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-[120px] w-[120px] rounded-full opacity-25" style={{ background: c }} />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[20px] border-t-[6px]" style={{ borderTopColor: c }} />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full" style={{ background: c }}>
                    <Icon name={it?.Icon ?? 'phone'} size={28} strokeWidth={2} stroke={light ? '#003D73' : '#fff'} />
                  </span>
                  <span className="text-[22px] font-extrabold tracking-[-0.02em] text-ml-navy">{it?.Title}</span>
                  {it?.Body ? <span className="text-base font-medium leading-normal">{it.Body}</span> : null}
                  {it?.LinkLabel ? <span className="ml-arrow-link mt-auto">{it.LinkLabel} →</span> : null}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
