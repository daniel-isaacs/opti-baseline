import type { Metadata } from 'next';
import RiderSignIn from '@/app/_components/rider/RiderSignIn';
import { sanitizeReturnTo } from '@/lib/rider/cookies';

/**
 * /sign-in: the mock rider sign-in (demo). A static segment inside [locale], so it wins over the CMS catch-all next to it and
 * gets the normal site header and footer. `returnTo` is where to go afterwards; only same-site paths are accepted.
 */
export const metadata: Metadata = {
  title: 'Sign in | Metrolink',
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  return <RiderSignIn returnTo={sanitizeReturnTo(Array.isArray(returnTo) ? returnTo[0] : returnTo)} />;
}
