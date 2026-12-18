import Link from 'next/link';
import { Bell, Clock, Star } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import RiderAccountLink from './rider/RiderAccountLink';
import { siteConfig, type NavLink } from '@/lib/siteConfig';

/**
 * Metrolink utility row (mockup v2): a light #F2F6FB strip, right-aligned, with
 * News / Board Agendas / Get the App, the Schedules and Alerts shortcuts, the language
 * switcher, Rewards and Sign in. Desktop only; the mobile header carries search + menu.
 */
const item = 'flex items-center gap-2 text-ml-ink underline-offset-4 hover:underline hover:decoration-2';

function UtilityLink({ link, children }: { link: NavLink; children?: React.ReactNode }) {
  const body = children ?? link.label;
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={item}>
      {body}
    </a>
  ) : (
    <Link href={link.href} className={item}>
      {body}
    </Link>
  );
}

const TopNav = () => {
  const { utilityLinks, schedulesLink, alertsLink, rewardsLink, signInLink } = siteConfig;
  return (
    <div className="hidden bg-ml-mist lg:block" data-cms-group="Navigation">
      <div className="ml-container flex h-10 items-center justify-end gap-8 whitespace-nowrap text-sm font-bold">
        <nav aria-label="Utility" className="flex items-center gap-8">
          {utilityLinks.map((link) => (
            <UtilityLink key={link.label} link={link} />
          ))}
          <UtilityLink link={schedulesLink}>
            <Clock size={16} strokeWidth={2} aria-hidden="true" />
            {schedulesLink.label}
          </UtilityLink>
          <UtilityLink link={alertsLink}>
            <Bell size={16} strokeWidth={2} aria-hidden="true" />
            {alertsLink.label}
          </UtilityLink>
        </nav>
        <LanguageSwitcher />
        <UtilityLink link={rewardsLink}>
          <Star size={14} aria-hidden="true" className="fill-ml-amber text-ml-amber" />
          {rewardsLink.label}
        </UtilityLink>
        <span aria-hidden="true" className="h-[18px] w-px bg-[#c5d0dc]" />
        <RiderAccountLink variant="desktop" link={signInLink} />
      </div>
    </div>
  );
};

export default TopNav;
