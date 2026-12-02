// Shared helpers for the Metrolink Trains (Mtr*) blocks. Kept as `.ts` (not `.tsx`) so
// the `./cms/**/*.tsx` push glob does not scan it. Relative imports only: the CLI
// bundler does not resolve the `@/` alias, and next/* or lucide-react imports in
// cms/ break `cms:push` (cms:align rule L3).

/** The shape Graph returns for a `url` property (subset of the SDK's InferredUrl). */
export type MtrUrl =
  | {
      type?: string | null;
      default?: string | null;
      hierarchical?: string | null;
    }
  | null
  | undefined;

export type MtrHref = { href: string; external: boolean };

/** This site's own origin (DEPLOYED_URL), or null when it is not set. Server-side only. */
function ownOrigin(): string | null {
  try {
    return process.env.DEPLOYED_URL ? new URL(process.env.DEPLOYED_URL).origin : null;
  } catch {
    return null;
  }
}

/**
 * Resolve a `url` property to an href.
 * - Links to pages of this site (cms://content/...) come back from Graph as relative
 *   paths ("/tickets/"), which stay on the current host (localhost, preview, deployed).
 * - Absolute links are left exactly as Graph returns them and open in a new tab. That covers
 *   other sites AND CMS media such as PDFs, which live on the CMS host. (Only a link on this
 *   site's own origin, if one ever arrives absolute, is made relative.)
 */
export function resolveUrl(u: MtrUrl): MtrHref | null {
  const raw = u?.default ?? u?.hierarchical ?? null;
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw) || raw.startsWith('//')) {
    const own = ownOrigin();
    if (own) {
      try {
        const parsed = new URL(raw, own);
        if (parsed.origin === own) return { href: `${parsed.pathname}${parsed.search}${parsed.hash}`, external: false };
      } catch {
        /* not a parseable URL: leave it as is */
      }
    }
    return { href: raw, external: true };
  }
  return { href: raw, external: false };
}

/** Anchor props for a resolved url: external links open in a new tab. */
export function anchorProps(u: MtrUrl): { href: string; target?: string; rel?: string } {
  const r = resolveUrl(u);
  if (!r) return { href: '#' };
  return r.external ? { href: r.href, target: '_blank', rel: 'noopener noreferrer' } : { href: r.href };
}

/** A CMS image reference (`contentReference` property) as Graph returns it: `url.default` is the absolute CMS media URL. */
export type MtrImageRef = { url?: MtrUrl } | null | undefined;

/**
 * Image src from a CMS media reference (images live in the CMS media library). Uses
 * `url.default` as-is, never resolveUrl: media lives on the CMS host, so making it
 * root-relative would point it at this site instead.
 */
export function imageSrc(ref: MtrImageRef): string | null {
  return ref?.url?.default ?? null;
}

/** Composition node of an element inside a section grid (absent at experience level). */
export function compositionNode(content: unknown): { key: string } | undefined {
  return (content as { __composition?: { key: string } }).__composition;
}

// ── Colours ──────────────────────────────────────────────────────────────────

/**
 * Metrolink line / accent colours, keyed by the values editors pick in the `Color` /
 * `Accent` select fields (see LINE_COLOR_ENUM). Hex values come from the v2 mockups.
 */
export const LINE_COLORS: Record<string, string> = {
  av: '#00AF43', // Antelope Valley
  vc: '#FFB81D', // Ventura County
  oc: '#FF8400', // Orange County
  riv: '#682E86', // Riverside
  sb: '#A32136', // San Bernardino
  pv: '#0071CE', // 91/Perris Valley
  ieoc: '#E92076', // Inland Empire-Orange County
  arrow: '#5C6B7A', // Arrow
  navy: '#003D73',
  blue: '#0075DE',
  sky: '#8EB9EF',
  yellow: '#FFD700',
  amber: '#FFB81D',
  lime: '#C4E45B',
  white: '#FFFFFF',
};

/** Lighter tints of the line colours, readable on the dark hero photo. */
export const LINE_TINTS: Record<string, string> = {
  av: '#5FD38A',
  vc: '#FFC95C',
  oc: '#FFA552',
  riv: '#C9A3E6',
  sb: '#FF8C9C',
  pv: '#6DB3F8',
  ieoc: '#FF7AB4',
};

/** Hex for a colour key (falls back to navy). */
export function lineColor(key: string | null | undefined, fallback = '#003D73'): string {
  return (key && LINE_COLORS[key]) || fallback;
}

/** True for the light accents that need navy (not white) text/icons on top. */
export function isLightAccent(key: string | null | undefined): boolean {
  return ['yellow', 'amber', 'lime', 'sky', 'vc', 'white'].includes(key ?? '');
}

/** Section background from a display template's `background` setting (white when unset). */
export function backgroundClass(v: string | null | undefined): { section: string; dark: boolean } {
  switch (v) {
    case 'mist':
      return { section: 'bg-ml-mist', dark: false };
    case 'wash':
      return { section: 'bg-ml-wash', dark: false };
    case 'navy':
      return { section: 'bg-ml-navy text-white', dark: true };
    default:
      return { section: 'bg-white', dark: false };
  }
}

/** Grid columns from a display template's `columns` setting (two/three/four; three when unset). */
export function columnsClass(v: string | null | undefined): string {
  switch (v) {
    case 'two':
      return 'sm:grid-cols-2';
    case 'four':
      return 'sm:grid-cols-2 lg:grid-cols-4';
    default:
      return 'sm:grid-cols-2 lg:grid-cols-3';
  }
}

/** Section tag colour class from an `accent` setting (yellow when unset). */
export function tagClass(v: string | null | undefined): string {
  switch (v) {
    case 'sky':
      return 'ml-tag ml-tag-sky';
    case 'lime':
      return 'ml-tag ml-tag-lime';
    default:
      return 'ml-tag';
  }
}
