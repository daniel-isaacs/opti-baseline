import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { anchorProps, compositionNode, imageSrc } from './mtrShared';
import { Tick } from './mtrUi';

/** "Metrolink Mobile App" promo: feature list, store badges and a phone image, on a deep-navy rounded panel. */
export const MtrAppPromoContentType = contentType({
  key: 'MtrAppPromo',
  baseType: '_component',
  displayName: '[MTR] App Promo',
  description: 'Mobile app promotion with features, App Store / Google Play badges and a phone image.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Features: {
      type: 'array',
      displayName: 'Features',
      isLocalized: true,
      sortOrder: 20,
      items: { type: 'string' },
    },
    AppStoreUrl: { type: 'url', displayName: 'App Store Link', sortOrder: 30 },
    AppStoreBadge: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'App Store Badge', description: 'Pick an image from the CMS media library.', sortOrder: 31 },
    GooglePlayUrl: { type: 'url', displayName: 'Google Play Link', sortOrder: 40 },
    GooglePlayBadge: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Google Play Badge', description: 'Pick an image from the CMS media library.', sortOrder: 41 },
    NoteText: { type: 'string', displayName: 'Note Text', description: 'e.g. Mobile app tickets can now be', isLocalized: true, sortOrder: 50 },
    NoteLinkLabel: { type: 'string', displayName: 'Note Link Label', description: 'e.g. purchased online.', isLocalized: true, sortOrder: 60 },
    NoteUrl: { type: 'url', displayName: 'Note Link', sortOrder: 70 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Phone Image', description: 'Pick an image from the CMS media library.', sortOrder: 79 },
    ImageAlt: { type: 'string', displayName: 'Image Alt Text', isLocalized: true, sortOrder: 90 },
  },
});

type Props = { content: ContentProps<typeof MtrAppPromoContentType> };

export default function MtrAppPromo({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const features = (content.Features ?? []).filter(Boolean) as string[];
  const img = imageSrc(content.Image);
  const appStoreBadge = imageSrc(content.AppStoreBadge);
  const googlePlayBadge = imageSrc(content.GooglePlayBadge);

  return (
    <section {...pa(compositionNode(content))} className="bg-white py-12 lg:py-20">
      <div className="ml-container">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-[32px] bg-ml-deep px-7 pt-10 text-white md:grid-cols-2 lg:px-14 lg:pt-14">
          <span aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border-[72px] border-[rgba(142,185,239,.08)]" />
          <div className="relative flex flex-col gap-6 pb-10 lg:pb-14">
            <span className="ml-tag ml-tag-lime">Get the app</span>
            <h2 {...pa('Heading')} className="ml-h2 !text-white">
              {content.Heading ?? 'Metrolink Mobile App'}
            </h2>
            <ul {...pa('Features')} className="flex flex-col gap-3">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-lg font-medium text-ml-soft">
                  <Tick />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              {content.AppStoreUrl ? (
                <a {...anchorProps(content.AppStoreUrl)} aria-label="Download on the App Store">
                  {appStoreBadge ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...pa('AppStoreBadge')} src={appStoreBadge} alt="Download on the App Store" className="h-12 w-auto" />
                  ) : (
                    <span className="ml-btn ml-btn-white h-11 px-5 text-sm">App Store</span>
                  )}
                </a>
              ) : null}
              {content.GooglePlayUrl ? (
                <a {...anchorProps(content.GooglePlayUrl)} aria-label="Get it on Google Play">
                  {googlePlayBadge ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...pa('GooglePlayBadge')} src={googlePlayBadge} alt="Get it on Google Play" className="h-12 w-auto" />
                  ) : (
                    <span className="ml-btn ml-btn-white h-11 px-5 text-sm">Google Play</span>
                  )}
                </a>
              ) : null}
            </div>
            {content.NoteText ? (
              <p className="m-0 text-base font-medium text-ml-soft">
                <span {...pa('NoteText')}>{content.NoteText}</span>{' '}
                {content.NoteLinkLabel ? (
                  <a {...anchorProps(content.NoteUrl)} className="font-bold text-ml-yellow underline underline-offset-4 hover:text-white">
                    {content.NoteLinkLabel}
                  </a>
                ) : null}
              </p>
            ) : null}
          </div>
          {img ? (
            <div className="relative flex justify-center self-end">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...pa('Image')} src={img} alt={content.ImageAlt ?? ''} className="max-h-[420px] w-auto" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
