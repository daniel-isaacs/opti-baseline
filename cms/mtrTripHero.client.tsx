'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SIGN_IN_PATH, signInHref } from '../lib/rider/cookies';
import { signOutRider, useRider } from '../lib/rider/session';
import { Icon } from './mtrUi';

/**
 * Interactive parts of the MtrTripHero block (v2 mockup):
 *  - MtrHeroMap: the line map with labelled pins; picking a pin fills the planner "To".
 *  - MtrTripPlanner: the white planner card (Plan a trip / My trips / Service status tabs,
 *    One way / Round trip, From / To with swap, Leave, Find trains) and the "Day trip ideas"
 *    panel with its line filter. The planner is a GET form to the schedule page.
 * State is shared through a tiny module-level store so the map (in the hero grid) and the
 * planner (below it) stay in sync without a context provider in the server component.
 * No contentType export, so the CMS push ignores this file. All copy comes from CMS props.
 */

type Listener = (to: string) => void;
const listeners = new Set<Listener>();
const pickTo = (to: string) => listeners.forEach((l) => l(to));

export type HeroPin = { label: string; station: string; place: string; line: string; color: string; tint: string; x: number; y: number; side: string };
export type HeroTrip = { title: string; station: string; note: string; duration: string; color: string; lineName: string; href: string; external: boolean };

export function MtrHeroMap({ src, alt, pins }: { src: string | null; alt: string; pins: HeroPin[] }) {
  const [hover, setHover] = useState<string | null>(null);
  if (!src) return null;
  return (
    <div className="relative aspect-[1.396] w-full max-w-[680px] justify-self-end">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="absolute left-0 top-[-3.66%] block h-auto w-full opacity-95" />
      </div>
      <span role="img" aria-label={alt} className="absolute inset-0" />
      {pins.map((p) => {
        const on = hover === p.station;
        const side = p.side || 'right';
        const tf =
          side === 'top'
            ? 'translate(-12px, calc(-100% + 12px))'
            : side === 'left'
              ? 'translate(calc(-100% + 12px), -50%)'
              : side === 'below'
                ? 'translate(calc(-100% + 12px), -4px)'
                : 'translate(-12px, -50%)';
        const dir = side === 'left' || side === 'below' ? 'row-reverse' : side === 'top' ? 'column-reverse' : 'row';
        return (
          <button
            key={p.station + p.label}
            type="button"
            onClick={() => pickTo(p.station)}
            onMouseEnter={() => setHover(p.station)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(p.station)}
            onBlur={() => setHover(null)}
            aria-label={`${p.label}: plan a trip to ${p.station}`}
            className="absolute z-[2] flex cursor-pointer gap-2 border-0 bg-transparent p-0 text-left"
            style={{ left: `${p.x}%`, top: `${p.y}%`, transform: tf, flexDirection: dir as 'row', alignItems: side === 'top' || side === 'below' ? 'flex-start' : 'center' }}
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 flex-none rounded-full border-4 border-white transition-colors"
              style={{ background: on ? '#C4E45B' : '#003D73', boxShadow: `0 0 0 6px ${on ? 'rgba(196,228,91,.55)' : 'rgba(255,255,255,.25)'}` }}
            />
            <span
              className="flex items-stretch gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors"
              style={{ background: on ? 'rgba(0,24,47,.82)' : 'transparent', textShadow: '0 1px 8px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.6)', marginTop: side === 'below' ? 20 : 0 }}
            >
              <span aria-hidden="true" className="w-1 rounded-sm" style={{ background: p.color }} />
              <span className="flex flex-col gap-1">
                <span className="whitespace-nowrap text-base font-extrabold leading-5" style={{ color: on ? p.tint : '#fff' }}>
                  {p.label}
                </span>
                <span className="flex flex-col whitespace-nowrap text-xs font-medium leading-4 text-ml-soft">
                  <span>{p.place}</span>
                  {p.line ? (
                    <span className="font-bold" style={{ color: p.tint }}>
                      {p.line}
                    </span>
                  ) : null}
                </span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

type PlannerProps = {
  action: string;
  stations: string[];
  ctaLabel: string;
  alertCount: string;
  myTripsHref: string;
  statusHref: string;
  favoritesHref: string;
  ideasHeading: string;
  ideasLinkLabel: string;
  ideasHref: string;
  trips: HeroTrip[];
};

const TABS = [
  { id: 'plan', label: 'Plan a trip' },
  { id: 'trips', label: 'My trips' },
  { id: 'status', label: 'Service status' },
] as const;

export function MtrTripPlanner(props: PlannerProps) {
  const { action, stations, ctaLabel, alertCount, myTripsHref, statusHref, favoritesHref, ideasHeading, ideasLinkLabel, ideasHref, trips } = props;
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('plan');
  const [round, setRound] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [line, setLine] = useState('all');
  const rider = useRider();
  const rootRef = useRef<HTMLDivElement>(null);

  // Marks the hero as hydrated. The Optimizely Web campaign for signed-in riders rewrites the hero text, and text changed
  // before React has hydrated it is thrown away again (hydration mismatch), so the campaign code waits for this marker.
  useEffect(() => {
    rootRef.current?.closest('[data-ml-slot="hero"]')?.setAttribute('data-ml-hydrated', '1');
  }, []);

  // Pins on the map (another island) fill "To".
  useEffect(() => {
    const l: Listener = (s) => {
      setTo(s);
      setTab('plan');
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  const lines = useMemo(() => {
    const seen = new Map<string, { name: string; color: string; n: number }>();
    for (const t of trips) {
      if (!t.lineName) continue;
      const cur = seen.get(t.lineName) ?? { name: t.lineName, color: t.color, n: 0 };
      cur.n++;
      seen.set(t.lineName, cur);
    }
    return [...seen.values()];
  }, [trips]);
  const shown = line === 'all' ? trips : trips.filter((t) => t.lineName === line);
  const lineColor = line === 'all' ? '#003D73' : (lines.find((l) => l.name === line)?.color ?? '#003D73');
  const allStations = useMemo(() => {
    const s = new Set(stations);
    if (to) s.add(to);
    return [...s];
  }, [stations, to]);

  const fieldCls =
    'h-16 w-full min-w-0 cursor-pointer appearance-none truncate border-0 bg-white pt-5 text-base font-bold text-ml-ink outline-none focus-visible:shadow-[inset_0_0_0_2px_#0075DE]';

  return (
    <div ref={rootRef} id="plan" className="relative z-[6] scroll-mt-24 rounded-[24px] bg-white shadow-[0_30px_60px_-24px_rgba(0,30,60,.45)]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_clamp(420px,36vw,640px)]">
        {/* Planner */}
        <div className="flex min-w-0 flex-col">
          <div className="px-4 pt-4 lg:px-6">
            <div role="tablist" aria-label="Trip planner" className="ml-seg w-full max-w-[528px] grid-cols-3 rounded-[14px]">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className="flex min-h-12 items-center justify-center gap-2 !rounded-[10px] !px-2 !text-[15px] lg:!text-base"
                >
                  {t.id === 'status' ? (
                    <>
                      <span className="hidden sm:inline">{t.label}</span>
                      <span className="sm:hidden">Status</span>
                    </>
                  ) : (
                    t.label
                  )}
                  {t.id === 'status' && alertCount ? (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ml-yellow px-2 text-sm font-extrabold text-ml-navy">{alertCount}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          {tab === 'plan' ? (
            <form action={action} method="get" className="grid grid-cols-[minmax(0,1fr)_auto] content-start gap-3 p-4 lg:min-h-[324px] lg:p-6">
              <div role="radiogroup" aria-label="Trip type" className="ml-seg justify-self-start">
                <button type="button" role="radio" aria-checked={!round} onClick={() => setRound(false)}>
                  One way
                </button>
                <button type="button" role="radio" aria-checked={round} onClick={() => setRound(true)}>
                  Round trip
                </button>
              </div>
              <a href={favoritesHref} className="flex h-11 items-center gap-2 justify-self-end rounded-[10px] px-3 text-sm font-bold text-ml-navy hover:bg-ml-mist">
                <Icon name="star" size={18} strokeWidth={2.2} />
                <span>Favorite trips</span>
              </a>
              <input type="hidden" name="trip" value={round ? 'round' : 'oneway'} />

              <div className="relative col-span-2 grid min-w-0 grid-cols-1 gap-[1.5px] overflow-hidden rounded-2xl border-[1.5px] border-ml-field bg-ml-field sm:grid-cols-2">
                <label className="relative block min-w-0 bg-white">
                  <span className="pointer-events-none absolute left-5 top-2.5 z-[1] text-sm font-medium text-ml-muted">From</span>
                  <select name="origin" value={from} onChange={(e) => setFrom(e.target.value)} className={`${fieldCls} pl-5 pr-12 ${from ? '' : '!font-semibold !text-[#6b7785]'}`}>
                    <option value="">Station or city</option>
                    {allStations.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="relative block min-w-0 bg-white">
                  <span className="pointer-events-none absolute left-5 top-2.5 z-[1] text-sm font-medium text-ml-muted sm:left-9">To</span>
                  <select name="destination" value={to} onChange={(e) => setTo(e.target.value)} className={`${fieldCls} pl-5 pr-12 sm:pl-9 ${to ? '' : '!font-semibold !text-[#6b7785]'}`}>
                    <option value="">Station or city</option>
                    {allStations.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  aria-label="Swap From and To"
                  onClick={() => {
                    setFrom(to);
                    setTo(from);
                  }}
                  className="absolute right-3 top-1/2 z-[2] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-ml-field bg-white text-ml-blue transition-colors hover:bg-ml-wash sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:rotate-90"
                >
                  <Icon name="swap" size={18} strokeWidth={2.4} />
                </button>
              </div>

              <label className="relative col-span-2 block min-w-0 sm:col-span-1">
                <span className="pointer-events-none absolute left-5 top-2.5 z-[1] text-sm font-medium text-ml-muted">Leave</span>
                <select name="when" defaultValue="now" className={`${fieldCls} rounded-2xl border-[1.5px] border-ml-field pl-5 pr-12 hover:border-ml-blue`}>
                  <option value="now">Today · Leave now</option>
                  <option value="later">Today · Later</option>
                  <option value="tomorrow">Tomorrow</option>
                  <option value="weekend">This weekend</option>
                </select>
                <Icon name="chevronDown" size={18} strokeWidth={2.6} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ml-navy" />
              </label>
              <button type="submit" className="ml-btn ml-btn-primary col-span-2 h-16 px-8 text-[17px] sm:col-span-1">
                {ctaLabel}
                <Icon name="arrow" size={20} strokeWidth={2.6} />
              </button>
            </form>
          ) : tab === 'trips' ? (
            <div className="flex flex-col items-start gap-4 p-4 lg:min-h-[324px] lg:p-6">
              {rider.signedIn ? (
                <>
                  <p className="m-0 text-xl font-extrabold text-ml-navy">{'Welcome back' + (rider.firstName ? ', ' + rider.firstName : '') + '.'}</p>
                  <p className="m-0 max-w-md text-base font-medium text-ml-ink">Your saved trips and tickets live in your Metrolink account.</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a href={myTripsHref} className="ml-btn ml-btn-primary">
                      View my tickets
                    </a>
                    <button type="button" onClick={signOutRider} className="ml-btn ml-btn-outline">
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="m-0 text-xl font-extrabold text-ml-navy">Your trips, all in one place.</p>
                  <p className="m-0 max-w-md text-base font-medium text-ml-ink">Sign in to see upcoming trips, active tickets and the stations you saved.</p>
                  <a href={signInHref(SIGN_IN_PATH, '/')} className="ml-btn ml-btn-primary">
                    Sign in
                  </a>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 p-4 lg:min-h-[324px] lg:p-6">
              <p className="m-0 flex items-center gap-3 text-xl font-extrabold text-ml-navy">
                <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-ml-yellow px-2 text-base font-extrabold">{alertCount || '0'}</span>
                active service alerts
              </p>
              <p className="m-0 max-w-md text-base font-medium text-ml-ink">Delays, track changes and closures on every line, updated as they happen.</p>
              <a href={statusHref} className="ml-btn ml-btn-outline">
                See service status
              </a>
            </div>
          )}
        </div>

        {/* Day trip ideas */}
        <aside aria-label={ideasHeading} className="flex min-w-0 flex-col gap-2 border-t border-ml-line p-4 lg:border-l lg:border-t-0 lg:px-6 lg:pb-6 lg:pt-4">
          <span className="flex min-h-11 items-center justify-between gap-3 text-xl font-extrabold tracking-[-0.01em] text-ml-navy">
            {ideasHeading}
            {ideasLinkLabel ? (
              <a href={ideasHref} className="ml-arrow-link text-sm">
                {ideasLinkLabel} →
              </a>
            ) : null}
          </span>
          {lines.length > 1 ? (
            <label className="relative flex h-11 items-center gap-3 rounded-xl border-[1.5px] border-ml-mute-bd bg-white pl-4 pr-3 hover:border-ml-blue">
              <span className="text-sm font-medium text-ml-muted">Show</span>
              <span aria-hidden="true" className="h-5 w-1 rounded-sm" style={{ background: lineColor }} />
              <select
                aria-label="Filter by line"
                value={line}
                onChange={(e) => setLine(e.target.value)}
                className="h-full flex-1 cursor-pointer appearance-none border-0 bg-transparent text-sm font-bold text-ml-navy outline-none"
              >
                <option value="all">All lines</option>
                {lines.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name} Line ({l.n})
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={16} strokeWidth={2.6} className="pointer-events-none text-ml-navy" />
            </label>
          ) : null}
          <ul className="ml-scroll flex max-h-[268px] flex-col gap-2 overflow-y-auto pr-1">
            {shown.map((t) => (
              <li key={t.title + t.station} className="flex min-w-0 items-center gap-2 rounded-xl border-[1.5px] border-[#dfe5ec] bg-white py-1 pr-3 transition-colors hover:border-ml-mute-bd hover:bg-[#f7f9fc]">
                <button
                  type="button"
                  onClick={() => {
                    setTo(t.station);
                    setTab('plan');
                  }}
                  aria-label={`Plan a trip to ${t.station}`}
                  className="grid min-h-14 min-w-0 flex-1 grid-cols-[4px_minmax(0,1fr)] items-center gap-3 border-0 bg-transparent py-2 pl-3 pr-1 text-left"
                >
                  <span aria-hidden="true" className="self-stretch rounded-sm" style={{ background: t.color }} />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-base font-bold leading-5 text-ml-navy">{t.title}</span>
                    <span className="truncate text-xs font-medium leading-4 text-ml-ink">
                      {t.station}
                      {t.note ? ` · ${t.note}` : ''}
                    </span>
                    {t.duration ? (
                      <span className="flex items-center gap-1 text-xs font-bold leading-4 text-ml-muted">
                        <Icon name="clock" size={12} strokeWidth={2.4} />
                        {t.duration}
                      </span>
                    ) : null}
                  </span>
                </button>
                <a
                  href={t.href}
                  {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex h-8 flex-none items-center rounded-full border-2 border-ml-navy px-4 text-sm font-bold text-ml-navy transition-colors hover:bg-ml-navy hover:text-white"
                >
                  Buy ticket
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
