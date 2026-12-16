import type { Metadata } from "next";
import { Montserrat, Oswald } from "next/font/google";
import Script from "next/script";
import OptimizelyActivation from "./_components/OptimizelyActivation";
import OdpTag from "./_components/OdpTag";
import DevQuickLinks from "./_components/DevQuickLinks";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";
import "@/cms/registry";

// Metrolink Trains faces (from the v2 website concept): Montserrat for body copy
// and headings, Oswald for the tracked uppercase section tags and labels.
const bodyFont = Montserrat({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const tagFont = Oswald({
  variable: "--font-tag",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
};

// Optimizely Web Experimentation / Personalization project id. Public by design
// (it ends up in a client-side script URL), so it uses the NEXT_PUBLIC_ prefix.
// When unset, the snippet is simply not loaded — the app runs without it.
const WEB_SNIPPET_ID = process.env.NEXT_PUBLIC_OPTIMIZELY_WEB_SNIPPET_ID;

// Optimizely Data Platform (ODP) tracker ID (the "public key"; never the private key). Public by design: it is part of
// the tag URL. Checked against a strict pattern because it is written into an inline script. When unset or malformed,
// the ODP tag is simply not loaded.
const ODP_TRACKER_ID = process.env.NEXT_PUBLIC_ODP_TRACKER_ID?.trim();
const ODP_ENABLED = Boolean(ODP_TRACKER_ID && /^[A-Za-z0-9_-]{10,64}$/.test(ODP_TRACKER_ID));

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${tagFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {/*
          Optimizely Web Experimentation snippet, loaded via next/script.

          Strategy is `afterInteractive` (NOT beforeInteractive / a sync <head>
          script): the Web snippet mutates the DOM, and running it before React
          hydrates rewrites the SSR markup, causing hydration mismatches that make
          React revert the experiment. afterInteractive applies experiments after
          hydration — some flicker, but React stays stable. For flicker-free,
          React-native experimentation use Optimizely Feature Experimentation
          (server-side / React SDK) instead of this DOM-mutation snippet.

          The project id comes from NEXT_PUBLIC_OPTIMIZELY_WEB_SNIPPET_ID; without
          it, neither the snippet nor the route-change re-activation is rendered.
        */}
        {/* <QuickLinks /> */}
        <DevQuickLinks />
        {WEB_SNIPPET_ID && (
          <>
            <Script
              src={`https://cdn.optimizely.com/js/${WEB_SNIPPET_ID}.js`}
              strategy="afterInteractive"
            />
            <OptimizelyActivation />
          </>
        )}
        {/* Optimizely Data Platform tag + a page view on every client-side navigation (not on /preview). */}
        {ODP_ENABLED && <OdpTag trackerId={ODP_TRACKER_ID!} />}
      </body>
    </html>
  );
}
