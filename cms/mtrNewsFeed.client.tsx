'use client';

import { useMemo, useState } from 'react';
import { NewsCardView } from './mtrNewsCard';
import type { NewsCard } from './mtrNewsConfig';

/**
 * The article list of the News Feed block, with an optional category filter.
 *
 * The server fetches the articles and passes them in as plain data; every article is in the page's HTML, and the
 * filter only hides and shows them. Layouts:
 *   grid: the top story across the full width (the newest "featured" article, else the newest), then cards
 *   list: one compact line per article
 * No contentType export, so cms:push ignores this file.
 */
type Props = {
  cards: NewsCard[];
  layout: 'grid' | 'list';
  showFilters: boolean;
  /** Categories to offer, in display order (the server passes only those that have articles). */
  categories: { value: string; label: string }[];
};

const chip = 'rounded-full border-2 px-4 py-2 text-sm font-extrabold transition-colors';

export default function MtrNewsFeedClient({ cards, layout, showFilters, categories }: Props) {
  const [active, setActive] = useState('all');

  const visible = useMemo(() => (active === 'all' ? cards : cards.filter((c) => c.category === active)), [cards, active]);
  // Top story: the newest featured article, else the newest. Only worth a hero treatment when there is a grid below it.
  const lead = layout === 'grid' && visible.length > 3 ? (visible.find((c) => c.featured) ?? visible[0]) : null;
  const rest = lead ? visible.filter((c) => c !== lead) : visible;

  return (
    <div className="flex flex-col gap-8">
      {showFilters && categories.length > 1 ? (
        <div role="group" aria-label="Filter news by category" className="flex flex-wrap gap-2">
          {[{ value: 'all', label: 'All news' }, ...categories].map((c) => {
            const on = c.value === active;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(c.value)}
                className={`${chip} ${on ? 'border-ml-navy bg-ml-navy text-white' : 'border-ml-mute-bd bg-white text-ml-navy hover:border-ml-navy'}`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? 'story' : 'stories'}
      </p>

      {visible.length === 0 ? (
        <p className="m-0 rounded-[24px] border border-dashed border-ml-field p-10 text-center text-base font-bold text-ml-muted">
          {cards.length === 0 ? 'No news stories have been published yet.' : 'No stories in this category yet.'}
        </p>
      ) : layout === 'list' ? (
        <ul className="m-0 flex list-none flex-col overflow-hidden rounded-[24px] border border-ml-line bg-white p-0 shadow-ml-card">
          {visible.map((c, i) => (
            <li key={c.key} className={i ? 'border-t border-ml-line' : ''}>
              <NewsCardView card={c} variant="row" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-6 lg:gap-8">
          {lead ? <NewsCardView card={lead} variant="lead" /> : null}
          <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {rest.map((c) => (
              <li key={c.key}>
                <NewsCardView card={c} variant="card" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
