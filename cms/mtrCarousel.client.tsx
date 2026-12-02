'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Client-side carousel shell for the MtrHeroCarousel block. Slides are rendered on the
 * server and passed in; this only adds the scroll-snap track and a control bar (previous
 * / dots / next) BELOW the slides so they never cover the slide artwork.
 * No contentType export, so cms:push ignores it.
 */
export default function MtrCarousel({ slides, labels }: { slides: ReactNode[]; labels: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el || !count) return;
      const next = (i + count) % count;
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      setIndex(next);
    },
    [count],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const btn = 'flex h-11 w-11 items-center justify-center rounded-full text-lg font-extrabold transition-colors';

  return (
    <div aria-roledescription="carousel">
      <div ref={track} className="ml-snap flex snap-x snap-mandatory overflow-x-auto">
        {slides.map((slide, i) => (
          <div key={i} className="w-full shrink-0 snap-start" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}: ${labels[i] ?? ''}`}>
            {slide}
          </div>
        ))}
      </div>
      {count > 1 ? (
        <div className="flex items-center justify-center gap-2 bg-ml-deep px-4 py-3">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className={`${btn} text-white hover:bg-white/15`}>
            <span aria-hidden="true">&#8249;</span>
          </button>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              className={`h-2.5 rounded-full transition-all ${i === index ? 'w-8 bg-ml-yellow' : 'w-2.5 bg-white/40 hover:bg-white/70'}`}
            />
          ))}
          <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className={`${btn} text-white hover:bg-white/15`}>
            <span aria-hidden="true">&#8250;</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
