'use client';

import { useState, type ReactNode } from 'react';
import { Icon } from './mtrUi';

/**
 * Ride-frequency picker + recommendation card of the MtrTicketFinder block (v2 mockup).
 * Each option's highlights are rendered on the server (CMS rich text) and passed in.
 * No contentType export.
 */
export type TicketChoice = {
  label: string;
  sublabel: string;
  icon: string;
  accent: { ic: string; fg: string; bg: string; ring: string };
  passName: string;
  price: string;
  priceNote: string;
  details: ReactNode;
  linkLabel: string;
  href: string;
  external: boolean;
};

export default function MtrTicketPicker({ question, hint, choices, initial }: { question: string; hint: string; choices: TicketChoice[]; initial: number }) {
  const [cur, setCur] = useState(Math.min(Math.max(initial, 0), Math.max(choices.length - 1, 0)));
  const rec = choices[cur];
  return (
    <>
      <div className="flex flex-col gap-4 px-5 pb-6 pt-7 sm:px-8 sm:pt-8">
        <span className="flex flex-col gap-1">
          <span id="tk-q" className="text-xl font-extrabold leading-7 text-ml-navy">
            {question}
          </span>
          {hint ? <span className="text-base font-medium leading-6 text-ml-ink">{hint}</span> : null}
        </span>
        <div role="radiogroup" aria-labelledby="tk-q" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {choices.map((c, i) => {
            const on = i === cur;
            return (
              <button
                key={c.label}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setCur(i)}
                className={`flex flex-col items-start gap-1 rounded-2xl border-2 px-4 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-ml-blue sm:px-5 ${
                  on ? 'border-ml-navy bg-ml-navy' : 'border-white bg-white'
                }`}
              >
                <span aria-hidden="true" className="mb-2 flex h-11 w-11 items-center justify-center rounded-full" style={{ background: c.accent.ic, color: c.accent.fg }}>
                  <Icon name={c.icon || 'arrow'} size={22} strokeWidth={2.2} />
                </span>
                <span className={`text-base font-extrabold leading-6 ${on ? 'text-white' : 'text-ml-navy'}`}>{c.label}</span>
                <span className={`text-sm font-medium leading-5 ${on ? 'text-ml-soft' : 'text-ml-ink'}`}>{c.sublabel}</span>
              </button>
            );
          })}
        </div>
      </div>
      {rec ? (
        <div className="mx-5 mb-8 grid overflow-hidden rounded-[24px] bg-white shadow-[0_24px_48px_-24px_rgba(0,40,77,.3)] sm:mx-8 md:grid-cols-2" aria-live="polite">
          <div className="relative flex flex-col justify-center gap-3 overflow-hidden p-7 transition-colors sm:p-8" style={{ background: rec.accent.bg }}>
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full opacity-50" style={{ background: rec.accent.ring }} />
            <span className="ml-tag ml-tag-white relative !px-2 !py-0 !leading-5">Your best bet</span>
            <h3 className="relative m-0 text-[28px] font-extrabold leading-9 tracking-[-0.03em] text-ml-navy">{rec.passName}</h3>
            <div className="relative flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[36px] font-extrabold leading-10 tracking-[-0.03em] text-ml-navy">{rec.price}</span>
              <span className="text-base font-medium leading-6 text-ml-ink">{rec.priceNote}</span>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-4 p-7 sm:p-8">
            <div className="mtr-ticks text-base font-medium leading-6 text-ml-ink">{rec.details}</div>
            {rec.linkLabel ? (
              <a href={rec.href} {...(rec.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="ml-arrow-link self-start">
                {rec.linkLabel} →
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
