import { contentType, type ContentProps } from '@optimizely/cms-sdk';
import { getPreviewUtils } from '@optimizely/cms-sdk/react/server';
import { tripStations } from '../lib/trips/stations';
import { anchorProps, compositionNode } from './mtrShared';
import { SectionHeader } from './mtrUi';
import MtrTripResultsApp from './mtrTripResults.client';

/**
 * Trip planner results: the station-to-station planner and the next trains for the trip in the page address
 * (?origin=&destination=&date=&time=&trip=round). The home page planner card and the station-to-station card
 * both submit to the page that holds this block, so a rider lands on real trains.
 *
 * The trains come from Metrolink's published schedule (GTFS) through GET /api/trips (lib/trips). Everything the
 * rider reads outside the results is editable here and localized; the results themselves are generated.
 */
export const MtrTripResultsContentType = contentType({
  key: 'MtrTripResults',
  baseType: '_component',
  displayName: '[MTR] Trip Planner Results',
  description: 'Station-to-station planner with the next trains from the published schedule: direct and one-transfer trips, stops, a round-trip option and a Buy ticket link. Reads the trip from the page address.',
  compositionBehaviors: ['sectionEnabled'],
  mayContainTypes: [],
  properties: {
    Eyebrow: { type: 'string', displayName: 'Section Tag', description: 'e.g. PLAN A TRIP', isLocalized: true, sortOrder: 5 },
    Heading: { type: 'string', displayName: 'Heading', isLocalized: true, sortOrder: 10 },
    Intro: { type: 'string', displayName: 'Intro', isLocalized: true, sortOrder: 20 },
    PromptText: { type: 'string', displayName: 'Empty State Text', description: 'Shown until the rider has chosen two stations.', isLocalized: true, sortOrder: 30 },
    NoTrainsText: { type: 'string', displayName: 'No Trains Text', description: 'Shown when no train matches the search.', isLocalized: true, sortOrder: 40 },
    TicketLabel: { type: 'string', displayName: 'Ticket Button Label', description: 'e.g. Buy ticket', isLocalized: true, sortOrder: 50 },
    TicketUrl: { type: 'url', displayName: 'Ticket Button Link', sortOrder: 60 },
    NoteText: { type: 'string', displayName: 'Small Print', description: 'Shown under the results, e.g. that times are scheduled, not live.', isLocalized: true, sortOrder: 70 },
  },
});

type Props = { content: ContentProps<typeof MtrTripResultsContentType> };

const TICKETS = 'https://tickets.metrolinktrains.com/';

export default function MtrTripResults({ content }: Props) {
  const { pa } = getPreviewUtils(content);
  const ticket = content.TicketUrl ? anchorProps(content.TicketUrl) : { href: TICKETS, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <section {...pa(compositionNode(content))} className="bg-ml-mist py-10 lg:py-14">
      <div className="ml-container">
        <SectionHeader eyebrow={content.Eyebrow} heading={content.Heading} intro={content.Intro} pa={pa} className="mb-6" />
        <MtrTripResultsApp
          stations={tripStations}
          ticketHref={ticket.href}
          ticketExternal={ticket.target === '_blank'}
          labels={{
            prompt: content.PromptText ?? 'Pick where you\u2019re starting and where you\u2019re going, and we\u2019ll show the next trains.',
            noTrains: content.NoTrainsText ?? 'No trains match that search. Try a different time or day.',
            ticketLabel: content.TicketLabel ?? 'Buy ticket',
            note: content.NoteText ?? 'Times are scheduled, not live. For delays and cancellations, check Train Status.',
          }}
        />
      </div>
    </section>
  );
}
