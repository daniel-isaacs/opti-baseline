import type { ReactNode } from 'react';
import { anchorProps, type MtrUrl } from './mtrShared';

/**
 * Small presentational pieces shared by the Mtr* blocks (no contentType export, so the
 * CLI push ignores this file). Icons are inline SVG paths taken from the v2 mockups:
 * cms/ must not import lucide-react or next/* (cms:align rule L3).
 */

type PaFn = (field: string) => object;

const ICONS: Record<string, string[]> = {
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  chat: ['M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z'],
  box: ['M4 8l8-4 8 4v9l-8 4-8-4z', 'M4 8l8 4 8-4M12 12v9'],
  question: ['M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  mail: ['M4 6h16v12H4z', 'M4 7l8 6 8-6'],
  arrow: ['M5 12h14M13 6l6 6-6 6'],
  sun: ['M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  calendar: ['M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3'],
  train: ['M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM4 11h16M8 21l2-3M16 21l-2-3M8 15h.01M16 15h.01'],
  check: ['M5 12l5 5 9-10'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  pin: ['M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  swap: ['M7 4v16M7 4L3 8M7 4l4 4M17 20V4M17 20l-4-4M17 20l4-4'],
  chevronDown: ['M6 9l6 6 6-6'],
  chevronRight: ['M9 6l6 6-6 6'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
  star: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],
  locate: ['M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M12 2v3M12 19v3M2 12h3M19 12h3'],
  doc: ['M7 3h7l5 5v13H7z', 'M14 3v5h5'],
  note: ['M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 10h18M8 3v4M16 3v4'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
};

export function Icon({
  name,
  size = 24,
  strokeWidth = 2,
  className,
  stroke = 'currentColor',
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
  stroke?: string;
}) {
  const paths = ICONS[name] ?? ICONS.arrow;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Section header from the mockups: coloured Oswald tag, 44px navy heading, optional
 * intro, and an optional link or outline button aligned right on desktop.
 */
export function SectionHeader({
  eyebrow,
  heading,
  intro,
  tag = 'ml-tag',
  pa,
  fields = { eyebrow: 'Eyebrow', heading: 'Heading', intro: 'Intro' },
  linkLabel,
  linkUrl,
  linkField,
  linkStyle = 'arrow',
  dark = false,
  className = 'mb-8',
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  tag?: string;
  pa: PaFn;
  fields?: { eyebrow: string; heading: string; intro: string };
  linkLabel?: string | null;
  linkUrl?: MtrUrl;
  linkField?: string;
  linkStyle?: 'arrow' | 'button';
  dark?: boolean;
  className?: string;
}) {
  if (!eyebrow && !heading && !intro && !linkLabel) return null;
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-5 ${className}`}>
      <div className="flex max-w-[760px] flex-col gap-4">
        {eyebrow ? (
          <span {...pa(fields.eyebrow)} className={tag}>
            {eyebrow}
          </span>
        ) : null}
        {heading ? (
          <h2 {...pa(fields.heading)} className={`ml-h2 ${dark ? '!text-white' : ''}`}>
            {heading}
          </h2>
        ) : null}
        {intro ? (
          <p {...pa(fields.intro)} className={`m-0 text-base font-medium leading-6 [text-wrap:pretty] ${dark ? 'text-ml-soft' : 'text-ml-ink'}`}>
            {intro}
          </p>
        ) : null}
      </div>
      {linkLabel ? (
        <a
          {...anchorProps(linkUrl)}
          {...(linkField ? pa(linkField) : {})}
          className={linkStyle === 'button' ? `ml-btn ${dark ? 'ml-btn-white' : 'ml-btn-outline'}` : `ml-arrow-link ${dark ? '!text-white' : ''}`}
        >
          {linkLabel}
          {linkStyle === 'arrow' ? ' →' : null}
        </a>
      ) : null}
    </div>
  );
}

/** Small square colour marker used before a line / place line. */
export function Marker({ color, className = '' }: { color: string; className?: string }) {
  return <span aria-hidden="true" className={`mt-1 h-3 w-3 flex-none rounded-[3px] ${className}`} style={{ background: color }} />;
}

/** Green tick bullet (ticket highlights). */
export function Tick() {
  return (
    <span aria-hidden="true" className="mt-1 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-line-av">
      <Icon name="check" size={10} strokeWidth={4} stroke="#fff" />
    </span>
  );
}

/**
 * The outer frame of a block. Placed directly on the page, a block is its own full-width band: background,
 * vertical padding and the page gutter. Placed inside a Visual Builder section column, the section already
 * provides all three, so the block renders just its content (`inColumn`, from the composition node the
 * grid attaches to elements; absent for blocks placed directly on the page).
 */
export function Shell({
  attrs,
  inColumn,
  bg = 'bg-white',
  padding = 'py-14 lg:py-24',
  sectionClass = '',
  containerClass = '',
  id,
  children,
}: {
  attrs?: object;
  inColumn: boolean;
  bg?: string;
  padding?: string;
  sectionClass?: string;
  containerClass?: string;
  id?: string;
  children: ReactNode;
}) {
  if (inColumn) {
    return (
      <div {...attrs} id={id} className={`w-full min-w-0 ${containerClass}`}>
        {children}
      </div>
    );
  }
  return (
    <section {...attrs} id={id} className={`${bg} ${padding} ${sectionClass}`}>
      <div className={`ml-container ${containerClass}`}>{children}</div>
    </section>
  );
}

/** A section wrapper with the standard vertical rhythm and page gutter. */
export function Section({
  children,
  className = 'bg-white',
  padding = 'py-14 lg:py-24',
  attrs,
  label,
  id,
}: {
  children: ReactNode;
  className?: string;
  padding?: string;
  attrs?: object;
  label?: string;
  id?: string;
}) {
  return (
    <section {...attrs} id={id} aria-label={label} className={`${className} ${padding}`}>
      <div className="ml-container">{children}</div>
    </section>
  );
}
