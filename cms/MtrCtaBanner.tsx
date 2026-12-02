import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { anchorProps, compositionNode } from './mtrShared';
import { Shell } from './mtrUi';
import type { MtrCtaBannerDisplayTemplate } from './MtrDisplayTemplates';

/** Call-to-action band in a 32px rounded panel with a decorative circle (e.g. "Track your train"). */
export const MtrCtaBannerContentType = contentType({
  key: 'MtrCtaBanner',
  baseType: '_component',
  displayName: '[MTR] CTA Banner',
  description: 'A one-line heading, short text and a button on a coloured rounded panel.',
  compositionBehaviors: ['sectionEnabled', 'elementEnabled'],
  mayContainTypes: [],
  properties: {
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Body: { type: 'string', displayName: 'Body', isLocalized: true, sortOrder: 20 },
    CtaLabel: { type: 'string', displayName: 'CTA Label', isLocalized: true, sortOrder: 30 },
    CtaUrl: { type: 'url', displayName: 'CTA Link', sortOrder: 40 },
  },
});

type Props = {
  content: ContentProps<typeof MtrCtaBannerContentType>;
  displaySettings?: Partial<ContentProps<typeof MtrCtaBannerDisplayTemplate>>;
};

const THEMES = {
  yellow: { panel: 'bg-ml-yellow text-ml-navy', heading: '!text-ml-navy', body: 'text-ml-navy', button: 'bg-ml-navy text-white hover:bg-[#002a50]', ring: 'bg-white/40' },
  blue: { panel: 'bg-ml-blue text-white', heading: '!text-white', body: 'text-white/90', button: 'bg-ml-yellow text-ml-navy hover:bg-white', ring: 'bg-white/15' },
  navy: { panel: 'bg-ml-navy text-white', heading: '!text-white', body: 'text-ml-soft', button: 'bg-ml-yellow text-ml-navy hover:bg-white', ring: 'bg-ml-blue/50' },
} as const;

export default function MtrCtaBanner({ content, displaySettings }: Props) {
  const { pa } = getPreviewUtils(content);
  const inColumn = !!compositionNode(content);
  const theme = (displaySettings?.theme ?? 'yellow') as keyof typeof THEMES;
  const t = THEMES[theme] ?? THEMES.yellow;

  return (
    <Shell attrs={pa(compositionNode(content))} inColumn={inColumn} padding="py-8 lg:py-12">
        <div className={`relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[32px] px-7 py-9 md:flex-row md:items-center lg:px-12 lg:py-12 ${t.panel}`}>
          <span aria-hidden="true" className={`pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full ${t.ring}`} />
          <div className="relative flex flex-col gap-2">
            <h2 {...pa('Heading')} className={`m-0 text-[30px] font-extrabold leading-tight tracking-[-0.03em] lg:text-[40px] ${t.heading}`}>
              {content.Heading}
            </h2>
            {content.Body ? (
              <p {...pa('Body')} className={`m-0 max-w-[720px] text-lg font-medium leading-relaxed ${t.body}`}>
                {content.Body}
              </p>
            ) : null}
          </div>
          {content.CtaLabel ? (
            <a {...anchorProps(content.CtaUrl)} {...pa('CtaLabel')} className={`ml-btn relative h-14 flex-none px-8 ${t.button}`}>
              {content.CtaLabel}
            </a>
          ) : null}
        </div>
    </Shell>
  );
}
