# Changelog

All notable changes to the CMG Painting and Design website will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Changed (2026-12-15)
- **One curated service-area town list.** `SERVICE_AREAS` in the new `lib/service-area.ts` replaces `SERVICE_TOWNS` (About) and the hardcoded Contact list. **Why:** the two lists differed, and the JSON-LD named counties on some pages and other towns on Contact. The owner approved a curated list of 24 towns. **Outcome:** the home "Four counties" section, About, Contact, the footer and the HousePainter JSON-LD `areaServed` (layout, Contact, service pages) all render from that list, so they can't drift. Sussex now shows its towns instead of "Ask us about your town". Each county group on the home page has an anchor (`#towns-morris-county` and so on), and the footer county links point there instead of `/contact`. `SITE_CONFIG.counties` is derived from the list. New `tests/service-area.spec.ts`.

### Changed (2026-12-10)
- **Sanity CMS connected in production.** Project `kqtaia38`, dataset `production`; env vars set in Vercel (Production + Preview) and production redeployed. **Outcome:** `/studio` on the live site shows the Sanity login (verified). The gallery still shows the built-in photos until projects are published in Sanity.

### Added (2026-12-10)
- **Sanity Studio route at `/studio`** (`app/studio/[[...tool]]/`). **Why:** `sanity.config.ts` pointed at `/studio`, but the route never existed, so the CMS returned 404. **Outcome:** the Studio mounts (verified with a test project ID: it reaches Sanity's API). With no project configured it shows a clear "CMS not configured" page. The route is `noindex` and sends no analytics. New `tests/studio.spec.ts` (4 tests). A Sanity project still has to be created (see CLAUDE.md).

### Fixed (analytics, 2026-12-10)
- **Click events no longer send a `page_path` parameter.** gtag treats it as reserved and dropped it, and GA already records the page (`page_location`) on every hit. Verified on the live site with all hits intercepted: `page_view`, `click_phone`, `click_email`, `cta_click` and `generate_lead` all reach GA, with no personal data in any hit.
- **`tests/analytics.spec.ts` now passes on builds with a measurement ID too.** It reads events from GA's `dataLayer` as well as the test stub, and blocks real GA hits in every test.

### Security (dependency upgrade, 2026-12-10)
- **Upgraded the framework and CMS majors to clear all critical and high advisories** (owner-approved). **Why:** `npm audit --omit=dev` reported 4 critical and 28 high advisories, led by `next@14.2.16`, Sanity 3 CLI tooling (`decompress`, `adm-zip`, `zod`, `@sanity/cli`, `@sanity/codegen`), `cross-spawn`, `tar` and `nodemailer`. **Outcome:** `npm audit --omit=dev` went from 57 (4 critical, 28 high, 24 moderate, 1 low) to **18 moderate, 0 high, 0 critical**; full `npm audit` from 66 (4 critical, 31 high) to 18 moderate. The 18 moderates (`minimatch`, `css-what` and the `@oclif/*` / `@sanity/cli*` packages that depend on them) sit only in the Sanity CLI, which the site never runs; their fixes need majors the upstream packages don't accept yet.
  - Versions (all pinned exactly now): `next` 14.2.16 → 16.5.1, `react`/`react-dom` 18.3.1 → 19.3.1, `sanity` 3.99.0 → 7.0.0, `next-sanity` 9.12.3 → 13.5.2, `@sanity/client` 6.29.1 → 8.18.0, `@sanity/image-url` 1.2.0 → 2.2.0, `nodemailer` 6.10.1 → 10.6.6, `styled-components` 6.3.8 (transitive) → 6.7.0 (declared: required peer of Sanity 7 / next-sanity 13). Dev: `eslint` 8.57.1 → 9.39.5, `eslint-config-next` 14.2.16 → 16.5.1, `@types/react` 18 → 19.3.3, `@types/react-dom` 18 → 19.3.0, `@types/nodemailer` 6.4.22 → 8.0.2, `postcss` 8.5.6 → 8.5.34; `@playwright/test` 1.58.1, `typescript` 5.9.3, `tailwindcss` 3.4.19, `autoprefixer` 10.4.24, `@types/node` 20.19.30 unchanged but pinned.
  - `npm audit fix` (non-force) after the majors, plus scoped `overrides` in `package.json` for advisories pinned inside Sanity 7's CLI: `ws` 8.23.2 (in `@module-federation/dts-plugin`), `js-yaml` 3.15.3 and `smol-toml` 1.9.1 (in `@vercel/frameworks`), `tar` 8.1.7 (in `skills`). These are same-major patches except `tar` (7 → 8) in the `skills` helper, which only the Sanity CLI uses.
  - **Migration changes:** ESLint moved to the CLI with a flat config (`eslint.config.mjs`, `eslint-config-next/core-web-vitals`, same rule set; `.eslintrc.json` removed) because Next 16 removed `next lint`; `npm run lint` is now `eslint .`. The React Compiler rules in `eslint-plugin-react-hooks` 7 flagged two components, fixed in code rather than disabled: `Header` now closes its menus on route change by adjusting state during render instead of in an effect, and `BackToTop` reads the scroll position with `useSyncExternalStore` (server snapshot hidden, so no hydration mismatch). `sanity/lib/image.ts` uses the named `createImageUrlBuilder` export (the default export is deprecated in v2). `tsconfig.json`: `jsx: react-jsx`, `target: ES2017` and `.next/dev/types` include, as Next 16 requires. No dynamic routes use `params`/`searchParams`/`cookies()`/`headers()`, so no async-API changes were needed. `next.config.js` needed no changes (redirects, `remotePatterns`, formats kept). Builds use Turbopack (default in Next 16) with no webpack config needed.
  - **Verified:** `tsc --noEmit` and `npm run lint` 0 errors; `next build` passes with the same route table (every page static, `/gallery` ISR 60 s, `/api/contact` dynamic); Playwright on a production build: 465 passed, 7 skipped (baseline before the upgrade: 465 passed). With `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-CLJBR7VW63`: one `gtag.js` request and script tag, `__ga4Configured` true, and `click_phone`, `click_email`, `cta_click` and `generate_lead` reach `dataLayer` with no form values (GA hits intercepted). JSON-LD is still in the static HTML. Nodemailer 10 `createTransport`/`sendMail` API is unchanged (smoke-tested with a JSON transport).
  - **Requires Node.js 22.22+ or 24.15+** (Sanity 7 and its tooling). Check the Vercel project's Node.js version before merging.

### Fixed (SEO audit, 2026-12-10; full report in `SEO-AUDIT.md`)
- **One canonical host.** `www.cmgpaintinganddesign.com` now 308-redirects to the apex. **Why:** both hosts served every page with a 200, so search engines saw two copies of the site. **Outcome:** verified on a local production build.
- **Canonical tags and complete share tags on every page** (new `lib/seo.ts` `pageMeta()`). **Why:** 8 of 10 pages had no canonical, `og:url` pointed every page at the homepage, and About had no share image. **Outcome:** each page has a self canonical, its own `og:url` and the 1200×630 image.
- **JSON-LD is now in the HTML.** A new server component `components/seo/JsonLd.tsx` replaces 10 `next/script` blocks. **Why:** `afterInteractive` injected the structured data only after hydration, so crawlers that don't run JavaScript never saw it. **Outcome:** HousePainter, Service, BreadcrumbList (new, on service pages) and page schemas are in the static HTML.
- **Titles and descriptions.** **Why:** six titles repeated the brand, and the homepage title was 102 characters. **Outcome:** every title is 50–65 characters and leads with the search phrase; descriptions are 140–160 characters.
- **Image optimizer restricted to `cdn.sanity.io`.** **Why:** `hostname: '**'` made `/_next/image` an open proxy for any image on the internet.
- **Heading order** on gallery and contact (hidden H2 section headings), sitemap `lastModified` removed, and the footer credit now links straight to `codexium.ai`.

### Added
- **Google Analytics 4 (`G-CLJBR7VW63`).** The ID is set in Vercel (Production + Preview) and read from `NEXT_PUBLIC_GA_MEASUREMENT_ID`; GA stays off when it is missing or invalid. One tag, with client-side navigations counted once. Adds `cta_click` on links to `/contact`. Google signals and ad personalization are off. The contact form now uses `method="post"` and query strings carrying form fields are stripped, so form values can never reach GA through the URL. The privacy policy discloses GA (updated 2026-12-10). Verified on a production build with the real ID (hits intercepted). Docs: `docs/ANALYTICS.md`; tests: `tests/analytics.spec.ts`.
- **Conversion tracking.** GA4 loads only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. It then sends `generate_lead` on a successful form submit and `click_phone` / `click_email` on contact links. No personal data is sent. **Why:** the site had no analytics, so leads could not be measured. **Outcome:** turns on as soon as the env var is added in Vercel.
- `tests/seo.spec.ts`: 11 regression tests (canonical, one H1, server-rendered JSON-LD, title length, no doubled brand, www redirect). Full suite: 465 passed.

### Changed
- **Footer credit.** The bottom row now reads "Website built by Codexium", linking to https://www.codexium.ai (new tab). **Why:** owner request. **Outcome:** credit on every page; bottom row stacks below 1024px.
- **Facebook and Instagram icons in the header.** **Why:** the owner wants the profiles always visible. **Outcome:** both icons sit in the sticky top bar on every page and screen size (new `components/ui/SocialLinks.tsx`, shared with the footer). To fit phones and tablets the logo no longer shrinks, the CTA reads "Free estimate" below 1024px and "Estimate" below 380px, and the nav links are slightly tighter below 1024px.
- **Footer social links point to the live pages.** Facebook now links to https://www.facebook.com/profile.php?id=61597002894125 and Instagram to https://www.instagram.com/cmgpaintinganddesign/. **Why:** the owner created both pages. **Outcome:** both icons show in the footer (new tab, labelled), and JSON-LD `sameAs` lists both profiles.

- **Real CMG logo on the site** (owner request, 2026-11-21). **Why:** the owner supplied the final logo file (`CMG Logo.zip`: "CMG - Logo Final" JPG + EPS); the site was showing a typed wordmark. **Outcome:** the logo, with its white background removed (`public/images/brand/cmg-logo.png`), now shows in the header and footer; JSON-LD has a `logo`; the link-preview image (`og-image.jpg`) and favicons were rebuilt from the final logo. Facebook needs a re-scrape in the Sharing Debugger to pick up the new preview.
- **Crew photos taken off the site** (owner request, 2026-11-21). **Why:** the owner wants no photos of the crew for now. **Outcome:** the home page "How a CMG job runs" band now shows the finished red porch steps; the Powerwashing hero and services row use the stained-deck photo; the Powerwashing closing band uses the porch-floor photo; "Deck Powerwashing" was removed from the gallery (20 projects). The two image files stay in the repo, unused.
- **Site redesign** (branch `feature/site-redesign`). **Why:** the owner asked for a more modern site that doesn't look generic before the first social posts. The old site used template patterns: purple-to-blue gradient banners, glass cards, all-caps eyebrows, icon-card grids, "Ready to Get Started?" bands. **Outcome:**
  - New system: warm paper ground, navy-black ink, the logo's royal blue as the one accent; Red Hat Display/Text in place of Inter; one 1200px content column; one button style with hover/press motion; reduced-motion support.
  - Home rebuilt around real CMG work: a split hero with the Dutch colonial job, services as photo rows, a Cape Cod before/after where the finished photo "develops" from grey once on screen, a recent-projects grid, a dark "How a CMG job runs" band (four steps from CMG's proposals, owner named), a service-area type section, and a closing band with a photo.
  - Header: opaque sticky bar, Services mega panel with photo card, phone number, full-screen mobile menu, skip link. Desktop/mobile is now switched with CSS, which fixes the pre-existing mobile header-CTA test failure caused by a JS `isMobile` flip after hydration.
  - Inner pages: gradient banners replaced by a shared `PageHero` (service pages show their real photo in the hero); closing bands replaced by the shared photo `CTA`; services hub rebuilt as alternating photo rows; inner pages aligned to the new column.
  - Copy: h1s now name the category ("House painting in Northern New Jersey", "Request a free painting estimate"); one main action wording, "Request a free estimate", everywhere; filler ("transform", "flawless", "stand the test of time") replaced with facts from CMG's proposals; form errors say what to type.
  - Removed the unverified "Fully Insured" claim from the home page and footer (project rule: fact-checked copy only). Removed the unused `ServiceCard`/`ProjectCard` components.
  - Tests updated for the new copy and header; 421/421 passing on a production build.

### Added

- **Link-preview image and favicons** (`public/og-image.jpg` 1200x630, `favicon.ico` 16/32/48, `apple-touch-icon.png` 180, `icon.png` 512). **Why:** `app/layout.tsx` referenced them but they 404'd, so links shared on Facebook showed no picture before the first social post (Mon Nov 23). **Outcome:** the share card shows a real CMG exterior job beside the CMG logo, service line, counties and phone; browser tabs and home-screen bookmarks show the CMG mark. Built from the owner's logo file and a real project photo. Guarded by `tests/share-assets.spec.ts`.
- **Instagram-ready footer.** `SITE_CONFIG.social.instagram` (empty until the page is live); the footer and JSON-LD `sameAs` render every profile that has a URL. **Why:** add Instagram the moment the page exists without touching components. **Outcome:** one-line change in `lib/constants.ts`; social icons are now 44px tap targets with descriptive labels.

### Verified

- **Contact form delivers in production** (2026-11-21). A test quote request to the live `/api/contact` returned `{"success":true}` after a real SMTP send (~5.7s); all six SMTP/contact vars are set in Vercel Production. Inbox receipt to be confirmed by the owner.

### Changed

- **Documentation synced with code and the live site** (README, CLAUDE.md, ONBOARDING, PRODUCT, TODO, `.env.local.example`, `docs/SEO-GUIDE.md`, `docs/COMPONENT-GUIDE.md`, `tests/README.md`). **Why:** docs still said the contact form did not send email, the phone was a placeholder and the gallery used placeholder data, and README/ONBOARDING/SEO-GUIDE still published the street address and ZIP. **Outcome:** docs match the code; street address removed from all docs (city and state only); live URL, Vercel deployment, all env vars (including `SMTP_FROM`) and current test counts (207 tests, 414 runs) documented.

---

## [0.2.0] - 2026-09-24

First production release at https://cmgpaintinganddesign.com.

### Added

- **Real project photography** (PR #2). 21 real CMG project photos in `public/images/projects/` (WebP, EXIF/GPS stripped) described in `lib/projects.ts`, which now feeds the gallery instead of placeholder data; real header photos on all four service pages. **Why:** replace placeholders with actual work. **Outcome:** gallery and service pages show real CMG projects.
- **Home hero background image** (`public/images/hero-home.webp`, PR #2). AI-generated; must never be presented as a real CMG project.
- **Contact form email delivery** (PR #2). `/api/contact` sends quote requests over SMTP with Nodemailer (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CONTACT_EMAIL`), reply-to set to the visitor, HTML-escaped. When SMTP is not configured it returns 503 with the phone number instead of faking success. **Outcome:** leads reach the business inbox in production.
- **Vercel deployment** (PR #3). `vercel.json` declares the Next.js framework. Domain `cmgpaintinganddesign.com` (DNS at GoDaddy) points to Vercel with HTTPS; merges to `master` deploy production.
- **Privacy Policy page** (`/privacy`, PR #5), linked in the footer and sitemap. **Why:** Meta Instant Form lead ads require a privacy policy URL. **Outcome:** 2 E2E tests.
- `SERVICE_TOWNS` in `lib/constants.ts`: towns with completed CMG projects, grouped by county (PR #4).
- New About page Playwright tests: process steps, recent work, service area, and CTA link targets (PR #4).

### Changed

- **Real phone number** (973) 462-7310 replaces the placeholder in `lib/constants.ts` (PR #2).
- **About page rewrite** (`app/about/page.tsx`, PR #4). What: replaced generic copy with a specific, fact-checked story: locally owned Randolph, NJ company, more than a decade in business, residential and commercial work (senior-living, offices, schools, auto dealerships), older-home exterior work, and an owner-run note. Added a five-step "What to Expect on Every Job" section (walkthrough and written proposal, protection, preparation, Sherwin-Williams/Benjamin Moore two-coat finish, daily cleanup and labeled touch-up paint), a real-project strip linking to the gallery, a service-area section with documented towns per county, and an email link in the CTA. Replaced the "Insert Team Photo" placeholder with a real project photo. Why: the old page had placeholder content and unsupported claims ("100% Fully Insured", "5★ Customer Service"). All new facts come from CMG's own proposals and records. Outcome: a more specific, trustworthy About page. Lint, typecheck and build are clean, and all 395 Playwright tests pass (chromium and mobile).
- About page SEO: fixed the duplicated brand in the `<title>` caused by the root title template, rewrote the meta description, added a canonical URL and Open Graph overrides, and extended the JSON-LD to an `@graph` with `AboutPage` (`mainEntity`, `primaryImageOfPage`) and `BreadcrumbList`.
- `tel:` link on the About CTA now uses digits only.
- **Removed the street address and ZIP** from the site and structured data -- city and state only (PR #6). **Why:** owner rule (never publish a business street address). **Outcome:** guard test `tests/no-street-address.spec.ts` on /, /about, /contact, /privacy.

### Fixed

- Contact tests stub `/api/contact` (no real email is sent in tests), wait for hydration before filling the form, and add a test that a delivery failure shows the call-us message; the desktop-navigation suite is skipped on the mobile project (PR #2).

---

## [0.1.0] - 2026-02-28

### Added

- Initial project setup with Next.js 14, TypeScript, and Tailwind CSS.
- Home page with Hero, Services Overview, Why CMG, and CTA sections.
- Services hub page and four service detail pages (Interior Painting, Exterior Painting, Powerwashing, Light Carpentry).
- About page with stats, company story, core values, and CTA.
- Contact page with validated quote request form and service areas listing.
- Gallery page with category filtering, lightbox modal, and Sanity CMS integration.
- Contact form API route (`/api/contact`) with server-side validation.
- Sanity CMS configuration with project document schema for gallery management.
- Sanity Studio embedded at `/studio`.
- Reusable UI components: Button, Logo, ServiceCard, ProjectCard, BackToTop.
- Layout components: Header (sticky, responsive, mobile menu) and Footer (4-column).
- ContactForm component with client-side validation.
- Centralized site configuration in `lib/constants.ts`.
- Custom Tailwind theme with CMG brand colors, typography, and glass-effect utilities.
- SEO implementation: Schema.org structured data (HousePainter, WebSite, WebPage, Service, ContactPage, AboutPage).
- OpenGraph and Twitter Card metadata.
- Dynamic XML sitemap and robots.txt.
- Next.js Image Optimization with AVIF/WebP and Sanity CDN remote patterns.
- Playwright E2E test suite (~166 tests) covering all pages, components, navigation, forms, and responsive behavior.
- Test configuration for Desktop Chrome and iPhone 13 viewports.
- Documentation: Component Guide, Gallery Guide, SEO Guide, Playwright Testing Guide.
- Environment variable template (`.env.local.example`).
- ESLint configuration extending `next/core-web-vitals`.
