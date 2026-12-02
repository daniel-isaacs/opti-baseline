'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * A nav link that knows whether it is the current section. `match`:
 *  - 'prefix' (default): active on the link's own page and every page below it
 *  - 'exact': active only on the link's own page
 *  - notUnder: active everywhere EXCEPT below the given paths (the "Riders" audience tab is
 *    the whole rider site, i.e. everything that is not under /about/)
 * The active state is exposed as aria-current plus a `data-active` attribute, so the
 * caller styles it with Tailwind (`data-[active=true]:...`). Server components pass
 * plain props; only this leaf needs the client router.
 */
export default function ActiveLink({
  href,
  className,
  children,
  match = 'prefix',
  notUnder,
  external,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  match?: 'prefix' | 'exact';
  notUnder?: readonly string[];
  external?: boolean;
}) {
  const pathname = usePathname() || '/';
  const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
  const here = norm(pathname);
  const target = norm(href);
  let active: boolean;
  if (external) active = false;
  else if (notUnder) active = !notUnder.some((p) => here.startsWith(norm(p)));
  else active = match === 'exact' || target === '/' ? here === target : here.startsWith(target);

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} data-active="false">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} aria-current={active ? 'page' : undefined} data-active={active ? 'true' : 'false'}>
      {children}
    </Link>
  );
}
