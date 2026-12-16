'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    // The ODP tag installs `zaius` as a command queue straight away (the inline snippet below), then swaps in the real
    // library when tag.odp.optimizely.com/v2/<tracker>/zaius-min.js has loaded. Calls made in between are queued.
    zaius?: { event: (type: string, data?: Record<string, unknown>) => unknown };
  }
}

/**
 * Optimizely Data Platform (ODP) JavaScript tag, with a page view on every route change.
 *
 * Mounted from app/layout.tsx when NEXT_PUBLIC_ODP_TRACKER_ID is set (the tracker ID is public by design: it is in the
 * tag URL of every ODP site). The inline snippet is ODP's own ("Account Settings > Integrations > JavaScript tag"),
 * with the tracker ID filled in; its last line sends the page view for a FULL page load. Next `<Link>` navigations do
 * not reload the page, so the tag never sees them: on every pathname change after the first we send the same
 * `zaius.event('pageview')` ourselves. (Same idea as OptimizelyActivation for Optimizely Web.)
 *
 * Not loaded on the CMS preview route (/preview, used by Visual Builder): editors working on a page are not visitors.
 * Loaded with `afterInteractive` so it never delays the page becoming usable.
 */
export default function OdpTag({ trackerId }: { trackerId: string }) {
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const inPreview = pathname.startsWith('/preview');

  useEffect(() => {
    if (inPreview || lastPath.current === pathname) {
      lastPath.current = pathname;
      return;
    }
    lastPath.current = pathname;
    // Before the tag script has run, `zaius` does not exist yet; that first page view is the snippet's own.
    window.zaius?.event('pageview');
  }, [pathname, inPreview]);

  if (inPreview) return null;

  // ODP's snippet as given in the ODP console, apart from two things: the tracker ID is filled in, and the script is
  // always loaded over https (the original picks http or https from the page's protocol).
  const snippet = `var zaius=window['zaius']||(window['zaius']=[]);zaius.methods=["initialize","onload","customer","entity","event","subscribe","unsubscribe","consent","identify","anonymize","dispatch"];zaius.factory=function(e){return function(){var t=Array.prototype.slice.call(arguments);t.unshift(e);zaius.push(t);return zaius}};(function(){for(var i=0;i<zaius.methods.length;i++){var method=zaius.methods[i];zaius[method]=zaius.factory(method)}var e=document.createElement("script");e.type="text/javascript";e.async=true;e.src="https://tag.odp.optimizely.com/v2/${trackerId}/zaius-min.js";var t=document.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t)})();zaius.event('pageview');`;

  return (
    <Script id="odp-tag" strategy="afterInteractive">
      {snippet}
    </Script>
  );
}
