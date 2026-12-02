'use client';

import { useState } from 'react';
import { Icon } from './mtrUi';

/**
 * Day picker + line list of the MtrScheduleList block (v2 mockup schedules panel).
 * The chosen service day is passed on to each line's schedule link (?day=weekday|saturday|sunday).
 * No contentType export.
 */
export type ScheduleLine = { name: string; route: string; color: string; href: string; external: boolean; note: string };

const DAYS = [
  { id: 'weekday', label: 'Mon–Fri' },
  { id: 'saturday', label: 'Sat' },
  { id: 'sunday', label: 'Sun' },
];

function withDay(href: string, day: string) {
  if (href === '#' || href.startsWith('#')) return href;
  const [base, hash = ''] = href.split('#');
  return `${base}${base.includes('?') ? '&' : '?'}day=${day}${hash ? `#${hash}` : ''}`;
}

export default function MtrScheduleLines({ lines }: { lines: ScheduleLine[] }) {
  const [day, setDay] = useState('weekday');
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Service day" className="ml-seg w-full grid-cols-3">
        {DAYS.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={day === d.id} onClick={() => setDay(d.id)} className="h-10">
            {d.label}
          </button>
        ))}
      </div>
      <ul className="flex flex-col overflow-hidden rounded-2xl border border-ml-line">
        {lines.map((l, i) => (
          <li key={l.name} className={i ? 'border-t border-ml-line' : ''}>
            <a
              href={withDay(l.href, day)}
              {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="grid min-h-16 grid-cols-[6px_minmax(0,1fr)_16px] items-center gap-3 bg-white px-4 py-3 transition-colors hover:bg-ml-mist"
            >
              <span aria-hidden="true" className="h-9 rounded-[3px]" style={{ background: l.color }} />
              <span className="flex min-w-0 flex-col items-start gap-1">
                <span className="text-base font-bold text-ml-navy">{l.name}</span>
                <span className="text-sm font-medium text-ml-ink">{l.route}</span>
                {l.note ? <span className="rounded-full bg-[#FFF6CC] px-3 py-1 text-xs font-bold text-[#7a5c00]">{l.note}</span> : null}
              </span>
              <Icon name="chevronRight" size={16} strokeWidth={2.6} className="text-ml-navy" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
