import type { CSSProperties } from 'react';
import { OptimizelyGridSection, getPreviewUtils, type StructureContainerProps } from '@optimizely/cms-sdk/react/server';

/**
 * Visual Builder layout for Metrolink Trains: section > row > column > element.
 *
 *  - SectionFrame: the band (background, spacing, width, decoration). Used by MtrSection and, with defaults, by
 *    the shared BlankSection. A section's own fields are never delivered to the page, so all its options come
 *    from the display template (MtrSectionDefault) via `displaySettings`.
 *  - MtrRow / MtrColumn: rendered for every row / column of a section. Their options come from the optional
 *    MtrRowDefault / MtrColumnDefault display templates; with none chosen a row is equal-width columns.
 *
 * No content type is defined here (this file is scanned by the CMS push but exports none).
 */

type Settings = Record<string, string | boolean> | undefined;
type GridNodes = Parameters<typeof OptimizelyGridSection>[0]['nodes'];

const str = (s: Settings, key: string): string | undefined => {
  const v = s?.[key];
  return typeof v === 'string' && v ? v : undefined;
};
const inEditor = (node: unknown): boolean => Boolean((node as { __context?: { edit?: boolean } } | undefined)?.__context?.edit);

// Class names are written out in full so Tailwind can see them.
const BG: Record<string, { cls: string; dark: boolean }> = {
  white: { cls: 'bg-white', dark: false },
  mist: { cls: 'bg-ml-mist', dark: false },
  wash: { cls: 'bg-ml-wash', dark: false },
  navy: { cls: 'bg-ml-navy', dark: true },
  deep: { cls: 'bg-ml-deep', dark: true },
};
const SPACING: Record<string, string> = {
  standard: 'py-12 lg:py-20',
  compact: 'py-8 lg:py-10',
  spacious: 'py-16 lg:py-28',
  none: 'py-0',
};
const GAP: Record<string, string> = { standard: 'gap-5 lg:gap-8', compact: 'gap-3', wide: 'gap-8 lg:gap-16' };
const ALIGN: Record<string, string> = { stretch: 'items-stretch', start: 'items-start', center: 'items-center' };
/** Below the breakpoint the columns stack (or, for 3+ columns, sit two to a row). */
const COLLAPSE: Record<string, string> = {
  tablet: 'grid-cols-1 lg:[grid-template-columns:var(--mtr-cols)]',
  phone: 'grid-cols-1 md:[grid-template-columns:var(--mtr-cols)]',
  wrap: 'grid-cols-1 sm:grid-cols-2 lg:[grid-template-columns:var(--mtr-cols)]',
  wrapWide: 'grid-cols-1 sm:grid-cols-2 xl:[grid-template-columns:var(--mtr-cols)]',
};
const SURFACE: Record<string, string> = { none: '', card: 'mtr-surface-card', wash: 'mtr-surface-wash', navy: 'mtr-surface-navy' };
const PADDING: Record<string, string> = { none: '', standard: 'p-5 sm:p-7', spacious: 'p-7 sm:p-10' };
const VALIGN: Record<string, string> = { top: 'justify-start', center: 'justify-center', bottom: 'justify-end' };

/** grid-template-columns for `n` columns and a split preset. */
export function columnTemplate(split: string, n: number): string {
  const w = Array.from({ length: n }, () => 1);
  if (n > 1) {
    if (split === 'firstWide') w[0] = 1.25;
    else if (split === 'firstNarrow') w[0] = 0.5;
    else if (split === 'lastWide') w[n - 1] = 1.25;
  }
  return w.map((x) => `minmax(0,${x}fr)`).join(' ');
}

const Placeholder = ({ title, hint }: { title: string; hint: string }) => (
  <div className="rounded-xl border border-dashed border-ml-field p-4 text-center">
    <p className="m-0 text-sm font-bold text-ml-muted">{title}</p>
    <p className="m-0 mt-1 text-sm text-ml-muted">{hint}</p>
  </div>
);

export function MtrRow({ node, children, displaySettings }: StructureContainerProps) {
  const { pa } = getPreviewUtils(node as never);
  const n = node.nodes?.length ?? 0;
  if (n === 0) {
    return (
      <div {...pa(node as never)}>
        {inEditor(node) ? <Placeholder title="This row has no columns yet" hint="Split the row into columns, then drop elements into them." /> : null}
      </div>
    );
  }
  const collapse = str(displaySettings, 'collapse') ?? 'auto';
  const mode = collapse === 'tablet' ? 'tablet' : collapse === 'phone' ? 'phone' : n >= 5 ? 'wrapWide' : n >= 3 ? 'wrap' : 'tablet';
  const style = { '--mtr-cols': columnTemplate(str(displaySettings, 'split') ?? 'equal', n) } as CSSProperties;
  return (
    <div
      {...pa(node as never)}
      data-mtr="row"
      data-cols={n}
      style={style}
      className={`grid ${n === 1 ? 'grid-cols-1' : COLLAPSE[mode]} ${GAP[str(displaySettings, 'gap') ?? 'standard'] ?? GAP.standard} ${ALIGN[str(displaySettings, 'align') ?? 'stretch'] ?? ALIGN.stretch}`}
    >
      {children}
    </div>
  );
}

export function MtrColumn({ node, children, displaySettings }: StructureContainerProps) {
  const { pa } = getPreviewUtils(node as never);
  const surface = str(displaySettings, 'surface') ?? 'none';
  const padding = str(displaySettings, 'padding') ?? (surface === 'none' ? 'none' : 'standard');
  const empty = (node.nodes?.length ?? 0) === 0;
  return (
    <div
      {...pa(node as never)}
      data-mtr="col"
      className={`mtr-col flex min-w-0 flex-col gap-5 ${VALIGN[str(displaySettings, 'valign') ?? 'top'] ?? ''} ${SURFACE[surface] ?? ''} ${PADDING[padding] ?? ''}`}
    >
      {empty ? inEditor(node) ? <Placeholder title="This column has no content yet" hint="Add an element, such as a heading or an image." /> : null : children}
    </div>
  );
}

export function SectionFrame({
  content,
  displaySettings,
}: {
  content: { nodes?: GridNodes; [key: string]: unknown };
  displaySettings?: Settings;
}) {
  const { pa } = getPreviewUtils(content as never);
  const nodes = content.nodes ?? [];
  const bg = BG[str(displaySettings, 'background') ?? 'white'] ?? BG.white;
  const spacing = SPACING[str(displaySettings, 'spacing') ?? 'standard'] ?? SPACING.standard;
  const width = str(displaySettings, 'width') ?? 'container';
  const decoration = str(displaySettings, 'decoration') ?? 'none';

  return (
    <section {...pa(content as never)} data-mtr="section" data-tone={bg.dark ? 'dark' : 'light'} className={`mtr-section relative overflow-hidden ${bg.cls} ${spacing}`}>
      {decoration === 'rings' ? (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -left-40 -top-56 h-[640px] w-[640px] rounded-full border-[56px] ${bg.dark ? 'border-[rgba(142,185,239,.10)]' : 'border-[rgba(0,61,115,.05)]'}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-64 left-[30%] h-[420px] w-[420px] rounded-full border-2 ${bg.dark ? 'border-[rgba(196,228,91,.35)]' : 'border-[rgba(196,228,91,.7)]'}`}
          />
        </>
      ) : null}
      {decoration === 'circle' ? (
        <span aria-hidden="true" className="pointer-events-none absolute -right-48 -top-60 h-[420px] w-[420px] rounded-full bg-ml-yellow lg:h-[640px] lg:w-[640px]" />
      ) : null}
      <div className={`relative ${width === 'full' ? '' : 'ml-container'}`}>
        <div className={`flex flex-col gap-8 lg:gap-10 ${width === 'narrow' ? 'max-w-[920px]' : ''}`}>
          {nodes.length === 0 ? (
            inEditor(content) ? <Placeholder title="This section has no rows yet" hint="Add a row, split it into columns, then drop elements into them." /> : null
          ) : (
            <OptimizelyGridSection nodes={nodes} row={MtrRow} column={MtrColumn} />
          )}
        </div>
      </div>
    </section>
  );
}

// Note: no ComponentWrapper is passed to OptimizelyGridSection. Elements render themselves and mark their own
// editing boundary (pa(compositionNode(content))); a wrapper would add a second boundary around each one.
