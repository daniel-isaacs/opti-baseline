import Link from 'next/link';
import { siteConfig, type NavLink } from '@/lib/siteConfig';

function FooterLink({ link, className }: { link: NavLink; className: string }) {
  if ('external' in link && link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

/**
 * Metrolink footer (mockup v2): deep navy #00213F with two decorative rings, the white
 * logo and "Moving SoCal forward, one ride at a time.", two contact cards, six link
 * columns (lime Oswald headings), the app strip, then the legal row and social pills.
 * All copy comes from lib/siteConfig.ts.
 */
const Footer = () => {
  const { footerTagline, contactCards, footerColumns, appPromo, footerLegal, footerLegalLinks, social } = siteConfig;
  return (
    <footer className="relative overflow-hidden bg-ml-deep text-white" data-cms-group="Footer">
      <span aria-hidden="true" className="pointer-events-none absolute -right-60 -top-60 h-[720px] w-[720px] rounded-full border-[96px] border-[rgba(142,185,239,.08)]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-52 -left-32 h-[400px] w-[400px] rounded-full bg-ml-lime opacity-[.08]" />

      <div className="ml-container relative flex flex-col gap-12 pt-14 lg:gap-16 lg:pt-20">
        {/* Brand + contact */}
        <div className="grid items-end gap-10 border-b border-white/15 pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12 lg:pb-12">
          <div className="flex flex-col gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={siteConfig.logoWhiteSrc} alt={siteConfig.logoAlt} className="block h-7 w-auto self-start lg:h-8" />
            <h2 className="m-0 text-[36px] font-extrabold leading-[1.05] tracking-[-0.035em] !text-white [text-wrap:balance] lg:text-[56px] lg:leading-[60px]">
              {footerTagline.line1}
              <br />
              <span className="text-ml-lime">{footerTagline.line2}</span>
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {contactCards.map((card) => (
              <a
                key={card.label}
                href={card.href}
                className="flex flex-col gap-1 rounded-[20px] border border-white/15 bg-white/[.08] px-6 py-5 text-white transition-colors hover:bg-white/[.14]"
              >
                <span className="ml-label text-ml-sky">{card.label}</span>
                <span className="text-[22px] font-extrabold leading-8 tracking-[.04em] [font-variant-numeric:tabular-nums]">{card.number}</span>
                <span className="text-sm font-medium text-ml-soft">{card.note}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 xl:grid-cols-6">
          {footerColumns.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="flex min-w-0 flex-col gap-4">
              <span className="ml-label text-ml-lime">{col.heading}</span>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      link={link}
                      className="text-base font-medium leading-6 text-ml-soft underline-offset-4 hover:text-white hover:underline"
                    />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* App strip */}
        <div className="grid items-center gap-6 rounded-3xl border border-white/[.12] bg-white/[.06] p-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8 md:p-8">
          <div className="flex flex-col gap-1">
            <span className="text-xl font-extrabold leading-7 text-white">{appPromo.heading}</span>
            <span className="text-base font-medium leading-6 text-ml-soft">{appPromo.body}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {appPromo.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-ml-navy transition-colors hover:bg-ml-yellow"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>

        {/* Legal + social */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pb-8 pt-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium leading-5 text-[#b9cbe0]">
            <span>{footerLegal}</span>
            {footerLegalLinks.map((link) => (
              <FooterLink key={link.label} link={link} className="text-[#b9cbe0] underline-offset-[3px] hover:text-white hover:underline" />
            ))}
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Metrolink on social media">
            {social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center rounded-full border border-white/25 px-3 text-xs font-bold leading-4 text-ml-soft transition-colors hover:bg-white hover:text-ml-navy"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
