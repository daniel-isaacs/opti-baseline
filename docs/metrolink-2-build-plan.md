# Metrolink Trains (metrolink-2): build plan

Prepared 2026-12-01 before the build started.

## Scope and guardrails

| Item | Decision |
|---|---|
| Workspace | `metrolink-2/opti-baseline-metrolink-2` (branch `metrolink-2`, port 3036). All code changes happen here. |
| Reference | `metrolink/opti-baseline-metrolink`: **read only**. Its content models, display templates and scripts are ported by copying, never edited. |
| CMS | Same instance as the reference (`app-epsadi202601h6net002`), application `metrolink2` (host `localhost:3036`), start page `420effbb…` (BlankExperience), asset folder `3941a7bc…`. |
| Isolation from the reference site | New type prefix **`Mtr`** (reference uses `Met`), display names `[MTR] …`, template keys `Mtr…Default`, deterministic content keys namespaced `metrolink2-*` (reference uses `metrolink-*`). Pushes are filtered to the `Mtr` prefix, so the reference's `Met*` types, its pages and the shared `Page` / `RichTextBlock` types are never sent. |
| Design source of truth | Mockups v2 (desktop + mobile). metrolinktrains.com fills content gaps (interior pages, documents, station list). |
| Assets | Every content image and document is copied into the CMS media library (published), and pages reference them as `contentReference` / `cms://content/…`. No hot-links to metrolinktrains.com or the mockup host. The header and footer logos are part of the code-driven chrome, so they ship in `/public`. |

## 1. Rebrand (code)

Design tokens taken from the mockup source (exact values, not estimates):

| Token | Value | Use |
|---|---|---|
| Navy | `#003D73` | headings, primary nav bar, dark panels |
| Deep navy | `#00213F` / `#00182F` | footer, hero photo backdrop |
| Action blue | `#0075DE` (hover `#005FB8`) | primary buttons, links |
| Link blue | `#006BCF` | inline "→" links |
| Yellow | `#FFD700` | hero highlight, section tags, CTA |
| Amber | `#FFB81D` | active-tab underline, Ventura County Line |
| Lime | `#C4E45B` | pills, discount chips, footer headings |
| Sky | `#8EB9EF` | tags, active-nav underline |
| Ink / muted | `#2D2D2D` / `#5C6B7A` | body copy / secondary text |
| Mist / wash | `#F2F6FB` / `#E9F1FB` / `#DFE9F5` | section backgrounds, segmented controls |
| Line colours | AV `#00AF43`, VC `#FFB81D`, OC `#FF8400`, RIV `#682E86`, SB `#A32136`, 91/PV `#0071CE`, IEOC `#E92076`, Arrow `#5C6B7A` | line markers everywhere |
| Fonts | **Montserrat** (500/600/700/800) body and headings, **Oswald** 600 for uppercase tags | via `next/font/google` |
| Shape | radii 12/16/20/24/32 px, pills 999 px, soft navy shadows | |

Files:
- `app/globals.css`: new `@theme` tokens (`--color-ml-*`, blue ramp remapped to the Metrolink navy/blue), shared utilities (`.ml-container` = 1680 px max with 56 px gutters on desktop, `.ml-tag`, `.ml-h2`, `.ml-btn-*`, `.ml-card`).
- `app/layout.tsx`: Montserrat + Oswald.
- `lib/siteConfig.ts`: name "Metrolink", title "Metrolink Trains", utility links, audience tabs (Riders / About / Partners), 6 footer columns, support numbers, app links, legal and social links exactly as in the mockup.
- **Header** (`TopNav` + `MainNav`), per mockup: light utility row (News, Board Agendas, Get the App, Schedules, Alerts, language, Rewards, Sign in); logo row with audience tabs (amber active underline) and pill search; navy primary nav built from the CMS tree (Plan a Trip, Tickets, How to Ride, Destinations, Stay Safe, Support). Mobile: white bar with logo, search and menu; the drawer lists the CMS nav.
- **Footer**, per mockup: deep-navy band with decorative rings, logo + "Moving SoCal forward, one ride at a time.", two contact cards, 6 link columns, app strip, legal row with social pills.
- New logo SVGs (colour + white) from the mockup in `/public`.

## 2. Content models (`cms/`, prefix `Mtr`)

**Ported from the reference (same properties, restyled to the mockup):** 7 item types (`MtrAlertItem`, `MtrSlide`, `MtrQuickTool`, `MtrCard`, `MtrLinkItem`, `MtrStatItem`, `MtrFaqItem`) and 12 blocks (`MtrAlertBar`, `MtrHeroCarousel`, `MtrQuickTools`, `MtrCardGrid`, `MtrNewsHighlights`, `MtrLinkList`, `MtrStats`, `MtrFaq`, `MtrAppPromo`, `MtrPageHeader`, `MtrMediaText`, `MtrCtaBanner`).
Small, additive extensions so interior blocks can carry the mockup's section-tag pattern: `Eyebrow` on CardGrid / LinkList / Faq / Stats; `Accent` (line colour) and `Badge` / `BadgeEyebrow` on `MtrCard`.

**Ported display templates (5)** `MtrCardGridDefault`, `MtrLinkListDefault`, `MtrMediaTextDefault`, `MtrStatsDefault`, `MtrCtaBannerDefault`, with the same settings, plus:
- CardGrid `variant` gains **`feature`** (the mockup's destinations mosaic: first card large) and an `accent` setting for the section tag colour (yellow / sky / lime).

**New types for mockup sections that no reference model covers:**

| Type | Mockup section | Items |
|---|---|---|
| `MtrTripHero` | Hero: "Six counties. None of the traffic." photo and line-map pins, pills, CTA, trip planner card (Plan a trip / My trips / Service status, One way / Round trip, From / To, Leave, Find trains) and the "Day trip ideas" panel | `MtrMapPin`, `MtrDayTrip` |
| `MtrFindBar` | "Find my" Station / Train / Ticket / Schedule search + "Get alerts for your lines" card | none |
| `MtrScheduleList` | "Train schedules": holiday notice, Mon–Fri / Sat / Sun, line list, schedule links | `MtrLineItem` |
| `MtrTicketFinder` | "Your first ride, made easy.": ride-frequency picker, recommended pass, discount chips | `MtrTicketOption`, `MtrDiscount` |
| `MtrEventPromo` | "Free Ride Day": photo, ticket stub, CTAs, "Ride to the big events" | `MtrEventItem` |
| `MtrSupport` | "We're here to help.": safety line + 4 contact cards | `MtrSupportItem` |

The interactive pieces (planner tabs, ticket picker, day-trip filter, schedule day tabs) are small client components with no `contentType` export, so they stay out of the CMS push. All content they show is editable in the CMS.

Push: a prefix-scoped script (`scripts/metrolink/push-types.mjs`, `push-templates.mjs`) sends only `Mtr*` types and templates, then waits for the Graph schema before any code queries the new fields.

## 3. Site structure (18 BlankExperience pages, mockup IA)

| Path | Page | Source |
|---|---|---|
| `/` | Home | Mockup: TripHero, FindBar, ScheduleList, TicketFinder, CardGrid (feature) "Where to next?", EventPromo, Support |
| `/plan-a-trip/` | Plan a Trip | Mockup patterns + reference (planner, schedules, map) |
| `/plan-a-trip/schedules/` | Schedules | Reference "Schedules" |
| `/plan-a-trip/train-status/` | Train Status | Reference |
| `/plan-a-trip/stations/` | Stations | Reference |
| `/tickets/` (+ `tickets-fares`, `where-to-buy`, `discounts`) | Tickets | Reference, with the TicketFinder on the landing page |
| `/how-to-ride/` (+ `arrow-service`) | How to Ride | Reference |
| `/destinations/` | Destinations | Reference "Explore", mockup destinations mosaic + day trips |
| `/stay-safe/` | Stay Safe | Reference "Safety & Security" |
| `/support/` | Support | Mockup support section + FAQ / customer-service content from metrolinktrains.com |
| `/about/` (+ `agency`, `careers`, `our-trains`) | About | Reference; reached from the "About" audience tab and footer (kept out of the primary nav, as in the mockup) |

Seeding: `scripts/metrolink/seed-site.mjs`, ported and idempotent (deterministic keys, creates page shells first so `cms://` links resolve, always sends `routeSegment`, publishes). It keeps the reference's safety guard: it **refuses to overwrite an open draft made by a person** (for example, your edits in Visual Builder).

## 4. Assets

- `migrate-media.mjs` (ported): uploads the 11 mockup images (hero rider photo, line maps, destination photos, strawberry fields) from the extracted mockup bundle, plus every metrolinktrains.com image the interior pages use, to `<site assets>/Images/<section>`; publishes each; writes `media-map.json`.
- `migrate-documents.mjs` (ported): PDFs (timetables, ethics policy, careers documents) to `<site assets>/Documents/<area>` as GenericMedia, with %PDF and SHA-256 checks; writes `documents-map.json`.
- The seed fails if any image or document is missing from the maps, so no page is published pointing back at an external host.

## 5. Verification

1. `tsc --noEmit` + `eslint` clean.
2. Dev server on :3036: every page answers 200 with no "could not be found" text; link audit; image-host audit (CMS host only).
3. Graph check: all 18 pages published under the `metrolink2` host; the reference site's page count and `Met*` types are unchanged.
4. Visual comparison of the home page against the desktop and mobile mockups.

## Order of work

1. Plan (this document)
2. Theme, fonts, logos, siteConfig, header, footer
3. Port and extend the content types and display templates, write the new mockup blocks, register them
4. Typecheck and lint, push the `Mtr*` types and templates, wait for the Graph schema
5. Migrate media and documents
6. Seed the 18 pages, publish
7. Verify and report

---

## Build record (2026-12-01)

| Step | Result |
|---|---|
| Rebrand | `globals.css` (mockup tokens, Montserrat + Oswald), `layout.tsx`, `siteConfig.ts`, new `TopNav` / `MainNav` / `Footer`, `ActiveLink`, restyled `LanguageSwitcher` and `RichText` rendering, logos in `/public` |
| Content types | 32 `Mtr*` types (14 items + 18 blocks) and 5 `Mtr*` display templates pushed with `scripts/metrolink/push-types.mjs` (prefix-scoped; `Page` / `RichTextBlock` / `Met*` never sent). Map pin coordinates are `PosX` / `PosY` (the CMS rejects one-letter property names). |
| Media | 75 images (9 from the mockup, 66 from metrolinktrains.com, 37.7 MB) in `<site assets>/Images/{Home, Icons, Plan a Trip, Tickets, How to Ride, Destinations, Stay Safe, About}`, published; `media-map.json` |
| Documents | 6 PDFs (4.4 MB, %PDF + SHA-256 checked) in `<site assets>/Documents/{Schedules, About}`; `documents-map.json` |
| Pages | 18 BlankExperience pages created and published by `seed-site.mjs` (keys namespace `metrolink2-page`) |
| Checks | `tsc` + `eslint` clean; `next build` OK; `page-audit.mjs --links`: 18/18 pages 200, every content image from the CMS host, 34 internal links OK; `layout-check.cjs` on the production server: 36/36 page/viewport combinations clean (1440 px and 390 px); reference site: 19 `Met*` types, its templates and its open home draft unchanged |

Notes
- Primary nav order comes from the CMS tree order (creation order): Plan a Trip, Tickets, How to Ride, Destinations, Stay Safe, Support. About is excluded from the navy bar (`siteConfig.mainNavExclude`) and reached from the audience tabs and footer.
- The dev server (`next dev`) can intermittently answer 500 "Unexpected end of JSON input" while a Visual Builder tab with an expired preview token keeps polling `/preview`; the production build does not. `lib/graphRetry.ts` retries transient Graph failures (truncated JSON, network resets, 429/5xx) for the page route and the nav tree.
- Home-page event copy ("Free Ride Day", Nov 21, "Coming up · 18 days") and the Thanksgiving schedule notice are the mockup's placeholder copy; edit them in the CMS.
- Scripts: `push-types.mjs`, `migrate-media.mjs`, `migrate-documents.mjs`, `seed-site.mjs` (idempotent; refuses to overwrite a person's open draft), `wait-graph-schema.mjs`, `page-audit.mjs`, `layout-check.cjs` (needs `_ref/pw-setup.sh`), `stress.mjs`, `dev-bg.sh`, `run.sh`, `patch.mjs`.
