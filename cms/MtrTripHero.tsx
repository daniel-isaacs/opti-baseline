import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { MtrDayTripContentType, MtrMapPinContentType } from './MtrItems';
import { anchorProps, compositionNode, imageSrc, LINE_TINTS, lineColor, resolveUrl } from './mtrShared';
import { MtrHeroMap, MtrTripPlanner, type HeroPin, type HeroTrip } from './mtrTripHero.client';

/**
 * Homepage hero from the v2 mockup ("Photo · color lines"): a deep-navy band with the rider
 * photo blended in, "Six counties. None of the traffic." (first part in yellow), the perks
 * pills and CTA, the line map with labelled destination pins, and the white trip planner
 * card overlapping the band's lower edge, with the "Day trip ideas" panel beside it.
 */
export const MtrTripHeroContentType = contentType({
  key: 'MtrTripHero',
  baseType: '_component',
  displayName: '[MTR] Trip Planner Hero',
  description: 'Homepage hero: headline, perks, photo, line map with destination pins, trip planner and day trip ideas.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    HeadingHighlight: { type: 'string', displayName: 'Heading (yellow part)', description: 'e.g. Six counties.', isLocalized: true, sortOrder: 10 },
    Heading: { type: 'string', displayName: 'Heading', description: 'e.g. None of the traffic.', isLocalized: true, sortOrder: 20 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 30 },
    Perks: { type: 'array', displayName: 'Perks', description: 'Short perks shown with lime dots.', isLocalized: true, sortOrder: 40, items: { type: 'string' } },
    CtaLabel: { type: 'string', displayName: 'CTA Label', isLocalized: true, sortOrder: 50 },
    CtaUrl: { type: 'url', displayName: 'CTA Link', sortOrder: 60 },
    Image: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Background Photo', description: 'Rider photo, blended into the navy band.', sortOrder: 70 },
    MapImage: { type: 'contentReference', allowedTypes: ['_image'], displayName: 'Line Map', description: 'Transparent map of the Metrolink lines (shown on desktop).', sortOrder: 80 },
    MapAlt: { type: 'string', displayName: 'Line Map Alt Text', isLocalized: true, sortOrder: 85 },
    Pins: { type: 'array', displayName: 'Map Pins', isLocalized: true, sortOrder: 90, items: { type: 'component', contentType: MtrMapPinContentType } },
    Stations: { type: 'array', displayName: 'Stations', description: 'Station names offered in the planner From / To lists.', sortOrder: 100, items: { type: 'string' } },
    ScheduleUrl: { type: 'url', displayName: 'Planner Results Page', description: 'Where "Find trains" submits.', sortOrder: 110 },
    PlannerCtaLabel: { type: 'string', displayName: 'Planner Button Label', description: 'e.g. Find trains', isLocalized: true, sortOrder: 120 },
    AlertCount: { type: 'string', displayName: 'Active Alerts Count', description: 'Badge on the Service status tab, e.g. 3', sortOrder: 130 },
    StatusUrl: { type: 'url', displayName: 'Service Status Link', sortOrder: 140 },
    MyTripsUrl: { type: 'url', displayName: 'My Trips / Sign-in Link', sortOrder: 150 },
    DayTripsHeading: { type: 'string', displayName: 'Day Trips Heading', description: 'e.g. Day trip ideas', isLocalized: true, sortOrder: 160 },
    DayTripsLinkLabel: { type: 'string', displayName: 'Day Trips Link Label', description: 'e.g. More ideas', isLocalized: true, sortOrder: 170 },
    DayTripsUrl: { type: 'url', displayName: 'Day Trips Link', sortOrder: 180 },
    DayTrips: { type: 'array', displayName: 'Day Trips', isLocalized: true, sortOrder: 190, items: { type: 'component', contentType: MtrDayTripContentType } },
  },
});

type Props = { content: ContentProps<typeof MtrTripHeroContentType> };

export default function MtrTripHero({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const photo = imageSrc(content.Image);
  const map = imageSrc(content.MapImage);
  const perks = (content.Perks ?? []).filter(Boolean) as string[];

  const pins: HeroPin[] = (content.Pins ?? []).filter(Boolean).map((p) => ({
    label: p?.Label ?? '',
    station: p?.Station ?? p?.Label ?? '',
    place: p?.Place ?? '',
    line: p?.Line ?? '',
    color: lineColor(p?.Color, '#FFFFFF'),
    tint: (p?.Color && LINE_TINTS[p.Color]) || '#DBE6F3',
    x: Number(p?.PosX ?? 0),
    y: Number(p?.PosY ?? 0),
    side: p?.Side ?? 'right',
  }));
  const trips: HeroTrip[] = (content.DayTrips ?? []).filter(Boolean).map((t) => {
    const r = resolveUrl(t?.Url);
    return {
      title: t?.Title ?? '',
      station: t?.Station ?? '',
      note: t?.Note ?? '',
      duration: t?.Duration ?? '',
      color: lineColor(t?.Color),
      lineName: t?.LineName ?? '',
      href: r?.href ?? '#',
      external: r?.external ?? false,
    };
  });

  return (
    <section
      {...pa(compositionNode(content))}
      aria-label="Plan your trip"
      data-ml-slot="hero"
      className="relative z-[5] bg-[linear-gradient(180deg,#003D73_0,#003D73_calc(100%-120px),#fff_calc(100%-120px))] pb-8 pt-8 lg:bg-[linear-gradient(180deg,#003D73_0,#003D73_calc(100%-144px),#fff_calc(100%-144px))] lg:pb-12 lg:pt-12"
    >
      {/* Photo layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[120px] top-0 overflow-hidden bg-ml-night lg:bottom-[144px]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...pa('Image')}
            src={photo}
            alt=""
            className="absolute inset-y-0 left-[18%] block h-full w-[82%] object-cover object-[60%_30%] [mask-image:linear-gradient(90deg,transparent_10%,#000_55%,#000_90%,transparent_100%)] lg:left-0 lg:w-full lg:object-[50%_30%] lg:[mask-image:linear-gradient(90deg,transparent_34%,#000_54%,#000_90%,transparent_100%)]"
          />
        ) : null}
        <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,24,47,.92)_0%,rgba(0,24,47,.7)_22%,rgba(0,24,47,0)_34%,rgba(0,24,47,0)_50%,rgba(0,24,47,.6)_72%,rgba(0,24,47,.8)_100%)]" />
        <span className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,rgba(0,24,47,.85),rgba(0,24,47,0))]" />
        <span className="absolute inset-0 hidden bg-[radial-gradient(ellipse_13%_13%_at_38%_48%,rgba(0,24,47,.85)_0%,rgba(0,24,47,.6)_55%,rgba(0,24,47,0)_100%)] lg:block" />
      </div>

      <div className="ml-container relative">
        <div className="grid items-center gap-14 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pb-10">
          <div className="flex max-w-[640px] flex-col gap-5 lg:gap-6">
            <h1 className="m-0 text-[34px] font-extrabold leading-[1.08] tracking-[-0.035em] !text-white [text-wrap:balance] sm:text-[48px] lg:text-[72px] lg:leading-[76px]">
              {content.HeadingHighlight ? (
                <span {...pa('HeadingHighlight')} data-ml-slot="hero-highlight" className="text-ml-yellow">
                  {content.HeadingHighlight}
                </span>
              ) : null}{' '}
              <span {...pa('Heading')} data-ml-slot="hero-heading">
                {content.Heading}
              </span>
            </h1>
            {content.Intro ? (
              <p {...pa('Intro')} data-ml-slot="hero-intro" className="m-0 max-w-[520px] text-base font-medium leading-6 text-ml-soft [text-wrap:pretty] lg:text-xl lg:leading-7">
                {content.Intro}
              </p>
            ) : null}
            {perks.length ? (
              <ul {...pa('Perks')} data-ml-slot="hero-perks" className="flex flex-wrap items-center gap-x-6 gap-y-2 self-start rounded-2xl border border-white/25 bg-white/[.12] px-5 py-4">
                {perks.map((p) => (
                  <li key={p} className="flex items-center gap-2 whitespace-nowrap text-sm font-bold leading-6 text-white lg:text-base">
                    <span aria-hidden="true" className="h-2.5 w-2.5 flex-none rounded-full bg-ml-lime" />
                    {p}
                  </li>
                ))}
              </ul>
            ) : null}
            {content.CtaLabel ? (
              <a
                {...anchorProps(content.CtaUrl)}
                {...pa('CtaLabel')}
                data-ml-slot="hero-cta"
                className="inline-flex h-14 items-center self-start rounded-full bg-ml-yellow px-8 text-base font-extrabold text-ml-navy transition-colors hover:bg-white lg:h-16"
              >
                {content.CtaLabel}
              </a>
            ) : null}
          </div>
          <div {...pa('Pins')} className="hidden lg:flex lg:flex-col">
            <MtrHeroMap src={map} alt={content.MapAlt ?? 'Metrolink system map'} pins={pins} />
          </div>
        </div>

        <MtrTripPlanner
          action={anchorProps(content.ScheduleUrl).href}
          stations={(content.Stations ?? []).filter(Boolean) as string[]}
          ctaLabel={content.PlannerCtaLabel ?? 'Find trains'}
          alertCount={content.AlertCount ?? ''}
          myTripsHref={anchorProps(content.MyTripsUrl).href}
          statusHref={anchorProps(content.StatusUrl).href}
          favoritesHref={anchorProps(content.MyTripsUrl).href}
          ideasHeading={content.DayTripsHeading ?? 'Day trip ideas'}
          ideasLinkLabel={content.DayTripsLinkLabel ?? ''}
          ideasHref={anchorProps(content.DayTripsUrl).href}
          trips={trips}
        />
      </div>
    </section>
  );
}
