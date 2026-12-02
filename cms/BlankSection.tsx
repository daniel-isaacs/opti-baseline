import { SectionFrame } from './mtrLayout';

/**
 * The shared baseline section (BlankSection). It is a content type other demo sites use too, so it is not
 * changed in the CMS; only how THIS site draws it: the same frame as MtrSection with the default look (white
 * band, standard spacing, page gutter), and the same row / column rendering, so a section built by hand in
 * Visual Builder lines up with the rest of the site.
 */
type Props = {
  content: { nodes?: Parameters<typeof SectionFrame>[0]['content']['nodes']; [key: string]: unknown };
  displaySettings?: Record<string, string | boolean>;
};

export default function BlankSection({ content, displaySettings }: Props) {
  return <SectionFrame content={content} displaySettings={displaySettings} />;
}
