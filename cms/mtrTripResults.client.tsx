'use client';

import { Fragment, useEffect, useId, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import type { Itinerary, PlanResponse } from '../lib/trips/types';
import { clockInput, formatDateLong } from '../lib/trips/time';
import { Icon } from './mtrUi';

/**
 * Interactive part of the MtrTripResults block: the trip form, the next trains for it and, for a round trip, the
 * trains back. No contentType export.
 *
 * The page address is the single source of truth:  ?origin=&destination=&date=&time=&trip=round
 *   - the home page planner and the station-to-station card submit a plain GET form to this page, so they land here
 *     with origin / destination / when (or day) and get results without any extra step;
 *   - submitting the form below pushes a new address (back and forward work) instead of reloading the page;
 *   - the trains come from GET /api/trips (lib/trips), which reads Metrolink's published schedule.
 * It reads the address with useSyncExternalStore rather than next/navigation, so the page stays cacheable and the
 * Optimizely CLI can bundle this file when it scans cms/ for content types.
 */
export type TripResultsLabels = { prompt: string; noTrains: string; ticketLabel: string; note: string };
type Props = { stations: string[]; ticketHref: string; ticketExternal: boolean; labels: TripResultsLabels };
type Ok = Extract<PlanResponse, { ok: true }>;
type Ticket = { href: string; external: boolean; label: string };

// ── The address bar as state ─────────────────────────────────────────────────────────────────────────────────────
const URL_EVENT = 'mtr-trip-url';
/** Counts address changes (a new trip, Back, Forward) so unsaved form edits never outlive the address they were made on. */
let navCount = 0;
const subscribe = (notify: () => void) => {
  const onNavigate = () => {
    navCount++;
    notify();
  };
  window.addEventListener('popstate', onNavigate);
  window.addEventListener(URL_EVENT, onNavigate);
  return () => {
    window.removeEventListener('popstate', onNavigate);
    window.removeEventListener(URL_EVENT, onNavigate);
  };
};
const readNav = () => navCount;
const readServerNav = () => 0;
const readSearch = () => window.location.search;
const readServerSearch = () => '';
const noSubscribe = () => () => {};

type Trip = { origin: string; destination: string; round: boolean; when: string; day: string; date: string; time: string };

function parseSearch(search: string): Trip {
  const p = new URLSearchParams(search);
  return {
    origin: p.get('origin') ?? '',
    destination: p.get('destination') ?? '',
    round: p.get('trip') === 'round',
    when: p.get('when') ?? '',
    day: p.get('day') ?? '',
    date: p.get('date') ?? '',
    time: p.get('time') ?? '',
  };
}

/** The query string for GET /api/trips. */
function apiQuery(t: Pick<Trip, 'origin' | 'destination'> & Partial<Pick<Trip, 'when' | 'day' | 'date' | 'time'>>): string {
  const q = new URLSearchParams();
  for (const k of ['origin', 'destination', 'when', 'day', 'date', 'time'] as const) if (t[k]) q.set(k, t[k] as string);
  return q.toString();
}

function pushTrip(t: Pick<Trip, 'origin' | 'destination' | 'round' | 'date' | 'time'>) {
  const q = new URLSearchParams();
  if (t.origin) q.set('origin', t.origin);
  if (t.destination) q.set('destination', t.destination);
  if (t.round) q.set('trip', 'round');
  if (t.date) q.set('date', t.date);
  if (t.time) q.set('time', t.time);
  window.history.pushState(null, '', `${window.location.pathname}?${q.toString()}`);
  window.dispatchEvent(new Event(URL_EVENT));
}

// ── Data ─────────────────────────────────────────────────────────────────────────────────────────────────────────
type Fetched = { status: 'idle' } | { status: 'loading' } | { status: 'error' } | { status: 'ready'; res: PlanResponse };

/** Fetches /api/trips for a query string. Loading is derived (no state is set while the effect runs). */
function useTrips(query: string): Fetched {
  const [state, setState] = useState<{ query: string; res: PlanResponse | null } | null>(null);
  useEffect(() => {
    if (!query) return;
    const ctl = new AbortController();
    fetch(`/api/trips?${query}`, { signal: ctl.signal })
      .then((r) => r.json() as Promise<PlanResponse>)
      .then((res) => setState({ query, res }))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === 'AbortError')) setState({ query, res: null });
      });
    return () => ctl.abort();
  }, [query]);
  if (!query) return { status: 'idle' };
  if (state?.query !== query) return { status: 'loading' };
  return state.res ? { status: 'ready', res: state.res } : { status: 'error' };
}

// ── Styling shared with the home page planner ────────────────────────────────────────────────────────────────────
const fieldCls =
  'h-16 w-full min-w-0 cursor-pointer appearance-none rounded-[14px] border-[1.5px] border-ml-field bg-white px-5 pt-5 text-base font-semibold text-ml-ink outline-none hover:border-ml-blue focus:border-ml-blue';
const labelCls = 'pointer-events-none absolute left-5 top-2.5 z-[1] text-sm font-medium text-ml-muted';

function Field({ label, children, chevron = false }: { label: string; children: ReactNode; chevron?: boolean }) {
  return (
    <label className="relative block min-w-0">
      <span className={labelCls}>{label}</span>
      {children}
      {chevron ? <Icon name="chevronDown" size={18} strokeWidth={2.6} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ml-navy" /> : null}
    </label>
  );
}

// ── Trip cards ───────────────────────────────────────────────────────────────────────────────────────────────────
function LineChip({ name, color }: { name: string; color: string }) {
  // Navy text on white keeps the contrast at AA whatever the line colour is; the colour is wayfinding, beside the name.
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-ml-line bg-white px-3 py-1 text-xs font-extrabold text-ml-navy">
      <span aria-hidden="true" className="h-3 w-3 flex-none rounded-full" style={{ background: color }} />
      {name}
    </span>
  );
}

function TripCard({ it, ticket, pick }: { it: Itinerary; ticket: Ticket; pick?: { selected: boolean; onPick: () => void } }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return (
    <li className={`rounded-[22px] border bg-white shadow-ml-card ${pick?.selected ? 'border-ml-blue ring-2 ring-ml-blue' : 'border-ml-line'}`}>
      <div className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:p-6">
        <div className="flex min-w-0 flex-col gap-3">
          <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-extrabold leading-8 tracking-[-0.02em] text-ml-navy">
            <span>
              <span className="sr-only">Departs </span>
              {it.departs}
            </span>
            <span aria-hidden="true" className="text-ml-muted">
              <Icon name="arrow" size={20} strokeWidth={2.6} />
            </span>
            <span>
              <span className="sr-only">arrives </span>
              {it.arrives}
            </span>
          </p>
          <p className="m-0 text-sm font-semibold text-ml-ink">
            {it.duration} {'\u00b7'} {it.transfers === 0 ? 'Direct' : `${it.transfers} transfer`}
          </p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {it.legs.map((leg, n) => (
              <Fragment key={`${leg.train}-${n}`}>
                <li className="flex flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <LineChip name={leg.line} color={leg.color} />
                    <span className="text-sm font-semibold text-ml-ink">
                      Train {leg.train} {'\u00b7'} toward {leg.headsign}
                    </span>
                  </span>
                  {it.transfers ? (
                    <span className="text-sm font-medium text-ml-muted">
                      {leg.from} {leg.departs} to {leg.to} {leg.arrives}
                    </span>
                  ) : null}
                </li>
                {it.connections[n] ? (
                  <li className="flex items-center gap-2 rounded-xl bg-ml-wash px-3 py-2 text-sm font-semibold text-ml-navy">
                    <span aria-hidden="true">
                      <Icon name="swap" size={16} strokeWidth={2.4} />
                    </span>
                    Change at {it.connections[n].at} {'\u00b7'} {it.connections[n].waitMinutes} min to connect
                  </li>
                ) : null}
              </Fragment>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-stretch">
          {pick ? (
            <button type="button" aria-pressed={pick.selected} onClick={pick.onPick} className={`ml-btn h-12 px-6 text-[15px] ${pick.selected ? 'ml-btn-primary' : 'ml-btn-outline'}`}>
              {pick.selected ? 'Selected' : 'Choose this train'}
            </button>
          ) : null}
          <a
            href={ticket.href}
            {...(ticket.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`ml-btn h-12 px-6 text-[15px] ${pick ? 'ml-btn-outline' : 'ml-btn-primary'}`}
          >
            {ticket.label}
          </a>
          <button type="button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)} className="ml-arrow-link justify-center text-sm">
            {open ? 'Hide stops' : 'Show stops'}
          </button>
        </div>
      </div>
      {open ? (
        <div id={detailsId} className="flex flex-col gap-5 border-t border-ml-line px-5 py-5 lg:px-6">
          {it.legs.map((leg, n) => (
            <div key={`${leg.train}-${n}`}>
              <p className="m-0 mb-2 text-sm font-bold text-ml-navy">
                {leg.line} {'\u00b7'} Train {leg.train}
              </p>
              <ol className="m-0 list-none p-0 pl-4" style={{ borderLeft: `4px solid ${leg.color}` }}>
                {leg.stops.map((s, k) => (
                  <li key={`${s.name}-${k}`} className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 py-1 text-sm text-ml-ink">
                    <span className="font-bold tabular-nums">{s.time}</span>
                    <span className={k === 0 || k === leg.stops.length - 1 ? 'font-bold' : ''}>{s.name}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function Message({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex flex-col items-start gap-3 rounded-[22px] px-5 py-4 text-base font-medium text-ml-ink ${tone === 'error' ? 'bg-[#FDECEF]' : 'bg-white shadow-ml-card'}`}>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-[22px] bg-white/70" />
      ))}
    </div>
  );
}

/** One direction: heading, the trains, "later trains" / "tomorrow" controls. */
function ResultList({
  title,
  res,
  ticket,
  labels,
  pickedId,
  onPick,
  onLater,
  onNextDay,
}: {
  title: string;
  res: Ok;
  ticket: Ticket;
  labels: TripResultsLabels;
  pickedId?: string;
  onPick?: (id: string) => void;
  onLater?: () => void;
  onNextDay?: () => void;
}) {
  const { query, itineraries } = res;
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h3 className="m-0 text-[22px] font-extrabold leading-8 tracking-[-0.02em] text-ml-navy">{title}</h3>
        <p className="m-0 text-sm font-semibold text-ml-muted">
          {query.dateLabel} {'\u00b7'} Trains after {query.timeLabel}
        </p>
      </div>
      {itineraries.length ? (
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {itineraries.map((it) => (
            <TripCard key={it.id} it={it} ticket={ticket} pick={onPick ? { selected: it.id === pickedId, onPick: () => onPick(it.id) } : undefined} />
          ))}
        </ol>
      ) : (
        <Message>
          <p className="m-0">{res.moreLater ? labels.noTrains : `${labels.noTrains} There are no more trains on ${query.dateLabel}.`}</p>
          {onNextDay ? (
            <button type="button" onClick={onNextDay} className="ml-btn ml-btn-outline h-11 px-5 text-[15px]">
              See {query.nextDateLabel} trains
            </button>
          ) : null}
        </Message>
      )}
      {res.moreLater && onLater ? (
        <button type="button" onClick={onLater} className="ml-btn ml-btn-outline h-12 self-start px-6 text-[15px]">
          Show later trains
        </button>
      ) : null}
    </section>
  );
}

// ── The block ────────────────────────────────────────────────────────────────────────────────────────────────────
export default function MtrTripResultsApp({ stations, ticketHref, ticketExternal, labels }: Props) {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  const nav = useSyncExternalStore(subscribe, readNav, readServerNav);
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const trip = parseSearch(search);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<{ search: string; id: string } | null>(null);
  const [draft, setDraft] = useState<{ nav: number; v: Pick<Trip, 'origin' | 'destination' | 'round' | 'date' | 'time'> } | null>(null);
  const [formError, setFormError] = useState('');

  // Outbound trains for the address in the browser.
  const outQuery = trip.origin && trip.destination ? `${apiQuery(trip)}${attempt ? `&r=${attempt}` : ''}` : '';
  const out = useTrips(hydrated ? outQuery : '');
  const outRes = out.status === 'ready' && out.res.ok ? out.res : null;
  const chosen = outRes ? (outRes.itineraries.find((i) => i.id === (picked?.search === search ? picked.id : '')) ?? outRes.itineraries[0]) : undefined;

  // Round trip: trains back, from an hour after the chosen outbound train arrives.
  const backQuery =
    trip.round && outRes && chosen
      ? apiQuery({ origin: outRes.query.destination, destination: outRes.query.origin, date: outRes.query.date, time: clockInput(chosen.arriveSec + 3600) })
      : '';
  const back = useTrips(backQuery);
  const backRes = back.status === 'ready' ? back.res : null;

  // The form shows what is in the address until the rider edits it; date and time fall back to what the server resolved ("now").
  const base = { origin: trip.origin, destination: trip.destination, round: trip.round, date: trip.date || outRes?.query.date || '', time: trip.time || outRes?.query.time || '' };
  const form = draft && draft.nav === nav ? draft.v : base;
  const edit = (patch: Partial<typeof form>) => setDraft({ nav, v: { ...form, ...patch } });
  const options = [...new Set([...stations, form.origin, form.destination].filter(Boolean))];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.origin || !form.destination) {
      setFormError(!form.origin ? 'Pick the station you are leaving from.' : 'Pick the station you are going to.');
      return;
    }
    setFormError('');
    pushTrip(form);
  };

  const ticket: Ticket = { href: ticketHref, external: ticketExternal, label: labels.ticketLabel };
  const go = (res: Ok, patch: { date?: string; time: string }) =>
    pushTrip({ origin: res.query.origin, destination: res.query.destination, round: trip.round, date: patch.date ?? res.query.date, time: patch.time });
  const lastDeparture = outRes?.itineraries.at(-1)?.departSec;
  const summary =
    out.status === 'loading' ? 'Finding trains' : outRes ? `${outRes.itineraries.length} ${outRes.itineraries.length === 1 ? 'train' : 'trains'} found from ${outRes.query.origin} to ${outRes.query.destination}` : '';

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} aria-label="Plan a trip" className="grid gap-4 rounded-[22px] bg-white p-5 shadow-ml-card lg:p-7">
        <div role="radiogroup" aria-label="Trip type" className="ml-seg justify-self-start">
          <button type="button" role="radio" aria-checked={!form.round} onClick={() => edit({ round: false })} className="h-10 px-4">
            One way
          </button>
          <button type="button" role="radio" aria-checked={form.round} onClick={() => edit({ round: true })} className="h-10 px-4">
            Round trip
          </button>
        </div>
        <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="From" chevron>
            <select name="origin" value={form.origin} onChange={(e) => edit({ origin: e.target.value })} className={`${fieldCls} pr-12 ${form.origin ? '' : '!font-semibold !text-[#6b7785]'}`}>
              <option value="">Station or city</option>
              {options.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="To" chevron>
            <select name="destination" value={form.destination} onChange={(e) => edit({ destination: e.target.value })} className={`${fieldCls} pr-12 ${form.destination ? '' : '!font-semibold !text-[#6b7785]'}`}>
              <option value="">Station or city</option>
              {options.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <button
            type="button"
            aria-label="Swap From and To"
            onClick={() => edit({ origin: form.destination, destination: form.origin })}
            className="absolute right-12 top-1/2 z-[2] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-ml-field bg-white text-ml-blue transition-colors hover:bg-ml-wash sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:rotate-90"
          >
            <Icon name="swap" size={18} strokeWidth={2.4} />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <Field label="Date">
            <input type="date" name="date" value={form.date} onChange={(e) => edit({ date: e.target.value })} className={fieldCls} />
          </Field>
          <Field label="Leave after">
            <input type="time" name="time" value={form.time} onChange={(e) => edit({ time: e.target.value })} className={fieldCls} />
          </Field>
          <button type="submit" className="ml-btn ml-btn-primary h-16 px-8 text-[17px]">
            Find trains
            <Icon name="arrow" size={20} strokeWidth={2.6} />
          </button>
        </div>
        {formError ? (
          <p role="alert" className="m-0 text-sm font-bold text-ml-red">
            {formError}
          </p>
        ) : null}
      </form>

      <div aria-live="polite" aria-busy={out.status === 'loading'} className="flex flex-col gap-6">
        <p className="sr-only">{summary}</p>
        {!hydrated ? (
          <div aria-hidden="true" className="min-h-24" />
        ) : out.status === 'idle' ? (
          <Message>
            <p className="m-0">{labels.prompt}</p>
          </Message>
        ) : out.status === 'loading' ? (
          <Skeleton />
        ) : out.status === 'error' ? (
          <Message tone="error">
            <p className="m-0">We couldn&rsquo;t load train times just now.</p>
            <button type="button" onClick={() => setAttempt(attempt + 1)} className="ml-btn ml-btn-outline h-11 px-5 text-[15px]">
              Try again
            </button>
          </Message>
        ) : !out.res.ok ? (
          <Message tone="error">
            <p className="m-0">{out.res.message}</p>
          </Message>
        ) : (
          <>
            <ResultList
              title={`${out.res.query.origin} to ${out.res.query.destination}`}
              res={out.res}
              ticket={ticket}
              labels={labels}
              pickedId={trip.round ? chosen?.id : undefined}
              onPick={trip.round ? (id) => setPicked({ search, id }) : undefined}
              onLater={lastDeparture !== undefined ? () => go(outRes as Ok, { time: clockInput(lastDeparture + 60) }) : undefined}
              onNextDay={() => go(out.res as Ok, { date: (out.res as Ok).query.nextDate, time: '00:00' })}
            />
            {trip.round ? (
              back.status === 'loading' ? (
                <Skeleton />
              ) : backRes?.ok ? (
                <ResultList title={`Return: ${backRes.query.origin} to ${backRes.query.destination}`} res={backRes} ticket={ticket} labels={labels} />
              ) : backRes ? (
                <Message tone="error">
                  <p className="m-0">{backRes.message}</p>
                </Message>
              ) : null
            ) : null}
            <p className="m-0 text-sm font-medium text-ml-muted">
              {labels.note} Schedule data: Metrolink, version {out.res.feed.version}, through {formatDateLong(out.res.feed.validThrough)}.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
