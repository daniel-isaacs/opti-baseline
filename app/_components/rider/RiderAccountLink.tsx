'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signInHref } from '@/lib/rider/cookies';
import { signOutRider, useRider } from '@/lib/rider/session';

/**
 * The header's account control (mock sign-in; see lib/rider). Signed out it is the "Sign in" link that already sat in
 * the utility row and the mobile bar, now pointing at /sign-in with the current page as the place to return to. Signed
 * in it shows the rider's first name and a Sign out button (the mobile bar shows the initial, linking to the account page).
 */
type Props = { variant: 'desktop' | 'mobile'; link: { label: string; href: string } };

function PersonIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" className="block fill-ml-navy transition-colors group-hover:fill-white">
      <circle cx="13" cy="10.5" r="4.6" />
      <path d="M3.5 28c0-7 4.3-11.6 9.5-11.6s9.5 4.6 9.5 11.6z" />
    </svg>
  );
}

export default function RiderAccountLink({ variant, link }: Props) {
  const pathname = usePathname();
  const { signedIn, firstName } = useRider();
  const initial = (firstName || 'R').slice(0, 1).toUpperCase();
  const href = signInHref(link.href, pathname);

  if (variant === 'mobile') {
    return (
      <Link
        href={signedIn ? link.href : href}
        aria-label={signedIn ? `${firstName || 'Your'} account` : link.label}
        className="group flex h-10 w-10 items-center justify-center"
      >
        {signedIn ? (
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-ml-navy text-sm font-extrabold text-white">
            {initial}
          </span>
        ) : (
          <span className="block h-8 w-8 overflow-hidden rounded-full bg-ml-control transition-colors group-hover:bg-ml-navy">
            <PersonIcon size={32} />
          </span>
        )}
      </Link>
    );
  }

  if (signedIn) {
    return (
      <span className="flex items-center gap-4">
        <Link href={link.href} className="group flex items-center gap-2 font-bold text-ml-navy">
          <span aria-hidden="true" className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ml-navy text-[13px] font-extrabold text-white">
            {initial}
          </span>
          <span className="underline-offset-4 group-hover:underline">Hi, {firstName || 'rider'}</span>
        </Link>
        <button type="button" onClick={signOutRider} className="font-bold text-ml-ink underline-offset-4 hover:underline">
          Sign out
        </button>
      </span>
    );
  }

  return (
    <Link href={href} className="group flex items-center gap-2 font-bold text-ml-navy">
      <span aria-hidden="true" className="block h-[26px] w-[26px] overflow-hidden rounded-full bg-ml-control transition-colors group-hover:bg-ml-navy">
        <PersonIcon size={26} />
      </span>
      <span className="underline-offset-4 group-hover:underline">{link.label}</span>
    </Link>
  );
}
