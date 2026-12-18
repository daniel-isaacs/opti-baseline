import {
  config,
  initContentTypeRegistry,
  initDisplayTemplateRegistry,
  BlankExperienceContentType,
  BlankSectionContentType,
} from '@optimizely/cms-sdk';
import { initReactComponentRegistry } from '@optimizely/cms-sdk/react/server';
import { requireEnv } from '@/lib/env';

import BlankExperience from './BlankExperience';
import BlankSection from './BlankSection';
import MtrExperience, { MtrExperienceContentType } from './MtrExperience';
import Page, { PageContentType } from './Page';
import RichText, { RichTextContentType } from './RichText';
import { mtrDisplayTemplates } from './MtrDisplayTemplates';

// Metrolink Trains (Mtr*) item types: rendered by their parent blocks, no component of their own.
import {
  MtrAlertItemContentType,
  MtrSlideContentType,
  MtrQuickToolContentType,
  MtrCardContentType,
  MtrLinkItemContentType,
  MtrStatItemContentType,
  MtrFaqItemContentType,
  MtrMapPinContentType,
  MtrDayTripContentType,
  MtrLineItemContentType,
  MtrTicketOptionContentType,
  MtrDiscountContentType,
  MtrEventItemContentType,
  MtrSupportItemContentType,
} from './MtrItems';
// Metrolink Trains blocks ported from the Met* reference build.
import MtrAlertBar, { MtrAlertBarContentType } from './MtrAlertBar';
import MtrHeroCarousel, { MtrHeroCarouselContentType } from './MtrHeroCarousel';
import MtrQuickTools, { MtrQuickToolsContentType } from './MtrQuickTools';
import MtrCardGrid, { MtrCardGridContentType } from './MtrCardGrid';
import MtrNewsHighlights, { MtrNewsHighlightsContentType } from './MtrNewsHighlights';
import MtrLinkList, { MtrLinkListContentType } from './MtrLinkList';
import MtrStats, { MtrStatsContentType } from './MtrStats';
import MtrFaq, { MtrFaqContentType } from './MtrFaq';
import MtrAppPromo, { MtrAppPromoContentType } from './MtrAppPromo';
import MtrPageHeader, { MtrPageHeaderContentType } from './MtrPageHeader';
import MtrMediaText, { MtrMediaTextContentType } from './MtrMediaText';
import MtrCtaBanner, { MtrCtaBannerContentType } from './MtrCtaBanner';
// Metrolink Trains blocks for the v2 mockup sections.
import MtrTripHero, { MtrTripHeroContentType } from './MtrTripHero';
import MtrFindBar, { MtrFindBarContentType } from './MtrFindBar';
import MtrScheduleList, { MtrScheduleListContentType } from './MtrScheduleList';
import MtrTripResults, { MtrTripResultsContentType } from './MtrTripResults';
import MtrTicketFinder, { MtrTicketFinderContentType } from './MtrTicketFinder';
import MtrEventPromo, { MtrEventPromoContentType } from './MtrEventPromo';
import MtrSupport, { MtrSupportContentType } from './MtrSupport';
// Metrolink News: the templated article page and the block that lists the stories.
import MtrNewsArticle, { MtrNewsArticleContentType } from './MtrNewsArticle';
import MtrNewsFeed, { MtrNewsFeedContentType } from './MtrNewsFeed';
// Visual Builder layout: section (container) and the elements that go in its columns.
import MtrSection, { MtrSectionContentType } from './MtrSection';
import {
  MtrHeading,
  MtrHeadingContentType,
  MtrImage,
  MtrImageContentType,
  MtrButtons,
  MtrButtonsContentType,
  MtrNumberCard,
  MtrNumberCardContentType,
  MtrAlertSignup,
  MtrAlertSignupContentType,
  MtrSearchCard,
  MtrSearchCardContentType,
  MtrCardElement,
  MtrStatElement,
  MtrSupportElement,
  MtrEventElement,
  MtrLinkElement,
  MtrFaqElement,
} from './MtrElements';

/**
 * Single configuration + registration point for the Optimizely SDK.
 * Imported for side effects by app/layout.tsx.
 *
 * Named registry.ts (not .tsx) so the optimizely.config.mjs `./cms/**\/*.tsx`
 * glob does not pick it up during `opti-cli config push` — only the files that
 * define content types should be scanned.
 *
 * To add a new content type:
 *   1. Define it in a cms/<Name>.tsx file (export the contentType() + a default
 *      React component, plus any display template).
 *   2. Import it here and register it in the three calls below:
 *        - initContentTypeRegistry      → the contentType() definition
 *        - initDisplayTemplateRegistry  → any display template(s)
 *        - initReactComponentRegistry   → map the content type key → component
 *   3. Push it: node --env-file=.env scripts/metrolink/push-types.mjs (Mtr* only).
 */
const env = requireEnv();

config({
  apiKey: env.OPTIMIZELY_GRAPH_SINGLE_KEY,
  graphUrl: env.OPTIMIZELY_GRAPH_GATEWAY,
});

/**
 * The content types this app defines and pushes to the CMS. Exported so other
 * surfaces (e.g. the /admin inspector) can read the same source of truth that's
 * registered with the SDK below.
 */
export const registeredContentTypes = [
  // SDK-native types the CMS can send (e.g. during preview).
  BlankExperienceContentType,
  BlankSectionContentType,
  PageContentType,
  // Metrolink Trains page type (Visual Builder + SEO / GEO fields)
  MtrExperienceContentType,
  // Metrolink News: templated article page
  MtrNewsArticleContentType,
  // Blocks
  RichTextContentType,
  // Metrolink Trains items
  MtrAlertItemContentType,
  MtrSlideContentType,
  MtrQuickToolContentType,
  MtrCardContentType,
  MtrLinkItemContentType,
  MtrStatItemContentType,
  MtrFaqItemContentType,
  MtrMapPinContentType,
  MtrDayTripContentType,
  MtrLineItemContentType,
  MtrTicketOptionContentType,
  MtrDiscountContentType,
  MtrEventItemContentType,
  MtrSupportItemContentType,
  // Metrolink Trains blocks
  MtrAlertBarContentType,
  MtrHeroCarouselContentType,
  MtrQuickToolsContentType,
  MtrCardGridContentType,
  MtrNewsHighlightsContentType,
  MtrLinkListContentType,
  MtrStatsContentType,
  MtrFaqContentType,
  MtrAppPromoContentType,
  MtrPageHeaderContentType,
  MtrMediaTextContentType,
  MtrCtaBannerContentType,
  MtrTripHeroContentType,
  MtrFindBarContentType,
  MtrScheduleListContentType,
  MtrTripResultsContentType,
  MtrTicketFinderContentType,
  MtrEventPromoContentType,
  MtrSupportContentType,
  MtrNewsFeedContentType,
  // Layout: section + elements
  MtrSectionContentType,
  MtrHeadingContentType,
  MtrImageContentType,
  MtrButtonsContentType,
  MtrNumberCardContentType,
  MtrAlertSignupContentType,
  MtrSearchCardContentType,
];

initContentTypeRegistry(registeredContentTypes);

initDisplayTemplateRegistry(mtrDisplayTemplates);

initReactComponentRegistry({
  resolver: {
    BlankExperience,
    BlankSection,
    MtrExperience,
    MtrNewsArticle,
    Page,
    // Blocks (resolver key === content-type key)
    RichTextBlock: RichText,
    MtrAlertBar,
    MtrHeroCarousel,
    MtrQuickTools,
    MtrCardGrid,
    MtrNewsHighlights,
    MtrLinkList,
    MtrStats,
    MtrFaq,
    MtrAppPromo,
    MtrPageHeader,
    MtrMediaText,
    MtrCtaBanner,
    MtrTripHero,
    MtrFindBar,
    MtrScheduleList,
    MtrTripResults,
    MtrTicketFinder,
    MtrEventPromo,
    MtrSupport,
    MtrNewsFeed,
    // Layout: section + elements. MtrCard / MtrStatItem / MtrSupportItem / MtrEventItem / MtrLinkItem / MtrFaqItem are item types that can also be placed as elements.
    MtrSection,
    MtrHeading,
    MtrImage,
    MtrButtons,
    MtrNumberCard,
    MtrAlertSignup,
    MtrSearchCard,
    MtrCard: MtrCardElement,
    MtrStatItem: MtrStatElement,
    MtrSupportItem: MtrSupportElement,
    MtrEventItem: MtrEventElement,
    MtrLinkItem: MtrLinkElement,
    MtrFaqItem: MtrFaqElement,
  },
});
