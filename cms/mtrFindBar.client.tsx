'use client';

import { useState } from 'react';
import { Icon } from './mtrUi';

/**
 * "Find my" search from the v2 mockup: a segmented Station / Train / Ticket / Schedule
 * picker that changes the placeholder and where the search goes. GET form, so it works
 * without JS too (it submits to the first option). No contentType export.
 */
export type FindOption = { id: string; label: string; placeholder: string; action: string; external: boolean };

export default function MtrFindSearch({ heading, options, findLabel }: { heading: string; options: FindOption[]; findLabel: string }) {
  const [cur, setCur] = useState(options[0]?.id ?? '');
  const opt = options.find((o) => o.id === cur) ?? options[0];
  if (!opt) return null;
  return (
    <form action={opt.action} method="get" target={opt.external ? '_blank' : undefined} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <h3 className="m-0 text-[22px] font-extrabold leading-8 tracking-[-0.02em] text-ml-navy">{heading}</h3>
        <div role="radiogroup" aria-label="What are you looking for?" className="ml-seg w-full grid-cols-4 sm:w-auto">
          {options.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={o.id === cur} onClick={() => setCur(o.id)} className="h-10 min-w-0 !rounded-lg !px-1 !text-[13px] sm:!px-4 sm:!text-sm">
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 gap-2">
        <label className="flex h-16 min-w-0 flex-1 items-center gap-2 rounded-[14px] border-[1.5px] border-ml-field bg-white pl-3 pr-1 hover:border-ml-blue focus-within:border-ml-blue">
          <Icon name="search" size={20} strokeWidth={2.4} className="flex-none text-ml-navy" />
          <span className="sr-only">{opt.placeholder}</span>
          <input name="q" type="text" placeholder={opt.placeholder} className="h-full min-w-0 flex-1 border-0 bg-transparent text-base font-semibold text-ml-ink outline-none" />
          <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center text-ml-blue">
            <Icon name="locate" size={20} strokeWidth={2.2} />
          </span>
        </label>
        <button type="submit" className="flex h-16 flex-none items-center justify-center rounded-[14px] bg-ml-navy px-6 text-base font-extrabold text-white transition-colors hover:bg-[#002a50] sm:px-8">
          {findLabel}
        </button>
      </div>
    </form>
  );
}
