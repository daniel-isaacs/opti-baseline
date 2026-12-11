import type { NewsCard } from './mtrNewsConfig';
import { Icon } from './mtrUi';

/**
 * One news article as a link: used by the News Feed block (server and client) and by the related stories under an
 * article. Plain presentational markup with no hooks, so it renders the same on the server and in the browser.
 * No contentType export, so the CMS push ignores this file.
 *
 *   lead: image beside the text (the top story)      card: image above the text      row: one compact line
 */
export type NewsCardVariant = 'lead' | 'card' | 'row';

/** Photo area: the article photo, or a navy panel with a train when it has none. */
function Photo({ card, className }: { card: NewsCard; className: string }) {
  return (
    <span className={`relative block overflow-hidden bg-ml-navy ${className}`}>
      {card.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={card.image} alt={card.imageAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-ml-sky">
          <Icon name="train" size={56} strokeWidth={1.6} />
        </span>
      )}
    </span>
  );
}

/** "November 12, 2026 · Service updates", as a line of small caps. A span, so it is valid inside the link. */
function Meta({ card }: { card: NewsCard }) {
  if (!card.dateLabel && !card.categoryLabel) return null;
  return (
    <span className="ml-label block text-[13px] text-ml-muted">
      {card.date && card.dateLabel ? <time dateTime={card.date}>{card.dateLabel}</time> : null}
      {card.dateLabel && card.categoryLabel ? ' \u00b7 ' : ''}
      {card.categoryLabel}
    </span>
  );
}

export function NewsCardView({ card, variant = 'card' }: { card: NewsCard; variant?: NewsCardVariant }) {
  if (variant === 'row') {
    return (
      <a href={card.href} className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-ml-mist">
        <span className="flex flex-1 flex-col gap-1">
          <Meta card={card} />
          <span className="text-lg font-extrabold leading-snug text-ml-navy group-hover:underline">{card.headline}</span>
        </span>
        <Icon name="chevronRight" size={20} strokeWidth={2.4} className="flex-none text-ml-navy" />
      </a>
    );
  }

  const lead = variant === 'lead';
  return (
    <a href={card.href} className={`ml-card group block h-full overflow-hidden ${lead ? 'lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]' : 'flex flex-col'}`}>
      <Photo card={card} className={lead ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[340px]' : 'aspect-[16/10]'} />
      <span className={`flex flex-col gap-3 ${lead ? 'p-6 lg:justify-center lg:p-10' : 'flex-1 p-6'}`}>
        <Meta card={card} />
        <span className={`font-extrabold leading-tight tracking-[-0.02em] text-ml-navy group-hover:underline ${lead ? 'text-[28px] lg:text-[36px]' : 'text-xl'}`}>{card.headline}</span>
        {card.summary ? (
          <span className={`text-base font-medium leading-relaxed text-ml-ink ${lead ? 'line-clamp-4' : 'line-clamp-3'}`}>{card.summary}</span>
        ) : null}
        <span className="ml-arrow-link mt-auto pt-1">Read the story {'\u2192'}</span>
      </span>
    </a>
  );
}
