'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Globe, ChevronDown } from 'lucide-react';
import { LOCALES, localizePath, stripLocale, findLocale } from '@/lib/locales';

/**
 * Language switcher driven by the CMS-enabled locales (lib/locales.generated.ts),
 * styled for the light utility row of the Metrolink header (globe, name, chevron).
 * Links to the same page in each other locale. With a single enabled locale it shows
 * the current language as a plain label (the mockup always shows "English").
 *
 * Opens on click and stays open until you pick a locale, click outside, or press Escape.
 */
export default function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || '/';

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const { localeKey, cleanPath } = stripLocale(pathname);
  const current = findLocale(localeKey) ?? LOCALES[0];
  const label = current?.displayName ?? 'English';

  if (LOCALES.length < 2) {
    return (
      <span className="flex items-center gap-2 text-ml-ink">
        <Globe size={16} strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-ml-ink underline-offset-4 hover:underline hover:decoration-2"
      >
        <Globe size={16} strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown size={12} strokeWidth={3} aria-hidden="true" className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>

      {open ? (
        <ul
          role="listbox"
          className="absolute right-0 z-[120] mt-2 min-w-[11rem] overflow-hidden rounded-2xl border border-ml-line bg-white p-2 shadow-ml-pop"
        >
          {LOCALES.map((locale) => {
            const active = locale.key === current.key;
            return (
              <li key={locale.key} role="option" aria-selected={active}>
                <Link
                  href={localizePath(cleanPath, locale.key)}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-3 py-2 text-sm transition-colors hover:bg-ml-mist ${
                    active ? 'font-bold text-ml-navy' : 'font-medium text-ml-ink'
                  }`}
                >
                  {locale.displayName}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
