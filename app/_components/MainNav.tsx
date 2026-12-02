import Link from 'next/link';
import { Menu, ChevronDown, Search, X } from 'lucide-react';
import { siteConfig } from '@/lib/siteConfig';
import { getNavTree, type NavNode } from '@/lib/navTree';
import ActiveLink from './ActiveLink';

/**
 * Metrolink main header (mockup v2):
 *  - Logo row (88px, white): logo, the audience tabs (Riders / About / Partners, amber
 *    underline on the active one) and a pill search box.
 *  - Primary nav (56px, navy #003D73, sticky): the start page's child pages from the CMS
 *    content tree (lib/navTree.ts), each 148px+ wide; the current section gets #1C5A94
 *    with a sky underline. Pages with children open a dropdown on hover / focus.
 *  - Mobile: one white bar with the logo, account, search and a menu (native <details>).
 * Pages in siteConfig.mainNavExclude (About) are reached from the tabs and the footer.
 */
function SearchForm({ id, className = '' }: { id: string; className?: string }) {
  const { action, param, placeholder } = siteConfig.search;
  return (
    <form action={action} method="get" role="search" className={className}>
      <div className="flex h-12 w-full items-center rounded-full border-[1.5px] border-ml-mute-bd bg-white transition-colors focus-within:border-ml-blue">
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <input
          id={id}
          name={param}
          type="search"
          placeholder={placeholder}
          className="h-full w-full min-w-0 rounded-full border-0 bg-transparent pl-5 text-base font-medium text-ml-ink outline-none xl:w-64"
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-ml-navy transition-colors hover:bg-ml-mist"
        >
          <Search size={22} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

const navItem =
  'flex h-14 min-w-[148px] items-center justify-center gap-1.5 px-5 text-base font-bold text-white transition-colors hover:bg-blue-800 data-[active=true]:bg-blue-800 data-[active=true]:shadow-[inset_0_-4px_0_#8EB9EF]';

const tabItem =
  'flex w-[124px] items-end justify-center px-5 pb-5 text-ml-ink transition-colors hover:bg-[#e9eef4] hover:text-ml-navy data-[active=true]:text-ml-navy data-[active=true]:shadow-[inset_0_-4px_0_#FFB81D] data-[active=true]:hover:bg-ml-mist';

function DesktopItem({ node }: { node: NavNode }) {
  if (node.children.length === 0) {
    return (
      <ActiveLink href={node.href} className={navItem}>
        {node.label}
      </ActiveLink>
    );
  }
  return (
    <div className="group relative">
      <ActiveLink href={node.href} className={navItem}>
        {node.label}
        <ChevronDown size={16} strokeWidth={2.6} aria-hidden="true" className="opacity-70 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
      </ActiveLink>
      <div className="invisible absolute left-0 top-full z-50 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <ul className="min-w-64 rounded-b-2xl border border-t-0 border-ml-line bg-white p-2 shadow-ml-pop">
          {node.children.map((child) => (
            <li key={child.href}>
              <Link href={child.href} className="block rounded-xl px-4 py-3 text-[15px] font-bold text-ml-navy transition-colors hover:bg-ml-mist">
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MobileItem({ node, depth = 0 }: { node: NavNode; depth?: number }) {
  return (
    <>
      <Link
        href={node.href}
        style={depth ? { paddingLeft: `${1 + depth}rem` } : undefined}
        className={`block rounded-xl px-4 py-3 hover:bg-ml-mist ${depth ? 'text-[15px] font-semibold text-ml-ink' : 'text-base font-extrabold text-ml-navy'}`}
      >
        {node.label}
      </Link>
      {node.children.map((child) => (
        <MobileItem key={child.href} node={child} depth={depth + 1} />
      ))}
    </>
  );
}

function AccountAvatar({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" className="block fill-ml-navy">
      <circle cx="13" cy="10.5" r="4.6" />
      <path d="M3.5 28c0-7 4.3-11.6 9.5-11.6s9.5 4.6 9.5 11.6z" />
    </svg>
  );
}

const MainNav = async ({ locale }: { locale?: string }) => {
  const tree = await getNavTree(locale);
  const exclude = new Set<string>(siteConfig.mainNavExclude);
  const topLevel: NavNode[] = [
    ...(tree.home && siteConfig.showHomeInNav ? [{ label: siteConfig.homeNavLabel, href: tree.home.href, children: [] }] : []),
    ...tree.items.filter((n) => !exclude.has(n.href)),
  ];
  const homeHref = tree.home?.href ?? '/';
  // The first audience tab is this rider site: active everywhere except the other tabs' sections.
  const otherTabPaths = siteConfig.audienceTabs.slice(1).filter((t) => !('external' in t && t.external)).map((t) => t.href);

  return (
    <>
      <header className="relative z-40 bg-white">
        {/* Desktop logo row */}
        <div className="ml-container hidden h-[88px] items-stretch justify-between border-b border-ml-line lg:flex">
          <div className="flex items-stretch gap-11" data-cms-field="brand_logo">
            <Link href={homeHref} aria-label="Metrolink home" className="flex items-end pb-5 transition-opacity hover:opacity-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={siteConfig.logoSrc} alt={siteConfig.logoAlt} className="block h-9 w-auto" />
            </Link>
            <nav aria-label="Audiences" className="flex items-stretch whitespace-nowrap text-base font-bold">
              {siteConfig.audienceTabs.map((tab, i) => (
                <ActiveLink
                  key={tab.label}
                  href={tab.href}
                  external={'external' in tab ? tab.external : false}
                  notUnder={i === 0 ? otherTabPaths : undefined}
                  className={tabItem}
                >
                  {tab.label}
                </ActiveLink>
              ))}
            </nav>
          </div>
          <SearchForm id="site-search" className="flex items-end pb-3" />
        </div>

        {/* Mobile bar */}
        <div className="flex h-16 items-center justify-between gap-3 border-b border-ml-line px-4 lg:hidden">
          <Link href={homeHref} aria-label="Metrolink home" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={siteConfig.logoSrc} alt={siteConfig.logoAlt} className="block h-6 w-auto" />
          </Link>
          <div className="flex items-center gap-1">
            <a
              href={siteConfig.signInLink.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={siteConfig.signInLink.label}
              className="flex h-10 w-10 items-center justify-center"
            >
              <span className="block h-8 w-8 overflow-hidden rounded-full bg-ml-control">
                <AccountAvatar size={32} />
              </span>
            </a>
            <a href={siteConfig.search.action} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full text-ml-navy hover:bg-ml-mist">
              <Search size={22} strokeWidth={2.4} aria-hidden="true" />
            </a>
            <details className="group/menu">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full text-ml-navy hover:bg-ml-mist [&::-webkit-details-marker]:hidden">
                <Menu size={24} strokeWidth={2.4} aria-hidden="true" className="group-open/menu:hidden" />
                <X size={24} strokeWidth={2.4} aria-hidden="true" className="hidden group-open/menu:block" />
                <span className="sr-only">Menu</span>
              </summary>
              <div className="fixed inset-x-0 top-16 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-ml-line bg-white px-4 pb-8 pt-4 shadow-ml-pop">
                <SearchForm id="site-search-mobile" className="mb-4" />
                <nav aria-label="Main (mobile)" className="flex flex-col">
                  {topLevel.map((node) => (
                    <MobileItem key={node.href} node={node} />
                  ))}
                </nav>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-ml-line pt-4">
                  {siteConfig.audienceTabs.map((tab) => (
                    <a key={tab.label} href={tab.href} className="rounded-full border-2 border-ml-navy px-4 py-2 text-sm font-bold text-ml-navy">
                      {tab.label}
                    </a>
                  ))}
                  {[siteConfig.schedulesLink, siteConfig.alertsLink].map((l) => (
                    <a key={l.label} href={l.href} className="rounded-full bg-ml-mist px-4 py-2 text-sm font-bold text-ml-navy">
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* Primary nav (desktop): sticky navy bar */}
      <nav aria-label="Riders" className="sticky top-0 z-30 hidden bg-ml-navy lg:block">
        <div className="ml-container flex items-stretch whitespace-nowrap">
          {topLevel.map((node) => (
            <DesktopItem key={node.href} node={node} />
          ))}
          {siteConfig.mainNavExtraLinks.map((link) => (
            <ActiveLink key={link.label} href={link.href} external={link.external} className={navItem}>
              {link.label}
            </ActiveLink>
          ))}
        </div>
      </nav>
    </>
  );
};

export default MainNav;
