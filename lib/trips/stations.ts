import { feed } from './data.ts';
import { listStations } from './search.ts';

/**
 * The stations offered by the trip planner: every stop in the bundled schedule that a train serves, in
 * alphabetical order. Server-side only (it pulls in the schedule JSON): the results block passes the list
 * to its client component as a prop.
 */
export const tripStations: string[] = listStations(feed);
