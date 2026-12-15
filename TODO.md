# Task Queue -- CMG Painting and Design Website

## Queue

- [ ] Add Meta Pixel + Conversions API (CAPI) for ad conversion tracking (behind a feature flag)
- [ ] Launch Meta (Facebook/Instagram) lead ads -- blocked on ad budget and ad account; plan and creatives are in the owner's local `cmg/marketing/meta-ads` folder
- [ ] Collect customer reviews and add a testimonials/reviews section (real, attributable reviews only)
- [ ] Set up Sanity CMS in production (project ID/dataset in Vercel) and load gallery content, or remove the integration
- [ ] Owner: confirm the 2026-11-21 test quote request (subject "New quote request: Other — TEST - Codexium launch check") arrived in the contact inbox (check Junk)
- [ ] Owner: confirm insurance coverage. The "Fully Insured" claim was removed from home and footer; it can be restored once confirmed.
- [ ] Owner: supply higher-resolution project photos (most are older phone shots). No crew/people photos for now (owner, 2026-11-21)
- [ ] Old logo file prints 973-462-7532; confirmed business number is (973) 462-7310. Check printed materials
- [ ] Verify service-page feature lists (cabinet refinishing, color consultation, fence painting, faux finishes) against CMG records
- [x] Set up Google Analytics integration — completed 2026-12-10 (GA4 G-CLJBR7VW63, see docs/ANALYTICS.md)
- [ ] Set up Google Business Profile and link to website (city/state only, service-area business)
- [ ] Verify site ownership in Google Search Console and submit sitemap
- [ ] Implement rate limiting on the `/api/contact` endpoint
- [ ] Add CAPTCHA or honeypot field to contact form to prevent spam
- [ ] Create 404 custom error page (`app/not-found.tsx`)
- [ ] Add loading states/skeletons for gallery page during Sanity data fetch
- [ ] Optimize Lighthouse performance score (target 90+)
- [ ] Add cookie consent banner if analytics is implemented
- [ ] Set up CI/CD pipeline with GitHub Actions for automated testing on PR

### From the 2026-12 SEO audit (see SEO-AUDIT.md)

- [x] **Critical:** upgrade `next` (14.2.16 has a published advisory) and the other packages flagged by `npm audit` — done 2026-12-10 (approved by the owner). Next 14.2.16 → 16.5.1, React 18 → 19.3.1, Sanity 3.99 → 7.0.0, next-sanity 9 → 13.5.2, nodemailer 6 → 10.6.6, ESLint 8 → 9 (flat config). `npm audit --omit=dev`: 4 critical / 28 high → 0 critical / 0 high (18 moderate left, all inside the Sanity CLI tooling). Build, lint, typecheck and 465/465 Playwright runs pass.
- [x] Embedded Sanity Studio route at `/studio` — 2026-12-10 (shows "CMS not configured" until a Sanity project ID is set).
- [x] Sanity project `kqtaia38` connected: CORS with credentials, env vars in Vercel, production redeployed; `/studio` shows the Sanity login — 2026-12-10.
- [ ] Before publishing the first gallery project in Sanity, enter several, because the gallery then switches from the 20 built-in photos to Sanity content only.
- [ ] Replace the deprecated `next/image` `priority` prop (Next 16) in `Logo`, `Hero` and `PageHero` with `preload` / `loading="eager"` + `fetchPriority="high"`, then re-check LCP.
- [ ] `tests/analytics.spec.ts`: the click/lead event tests stub `window.gtag`, which the real GA init replaces when the build has a GA ID, so those 2 tests (x2 projects) only pass on builds without the ID. Make the stub survive (or read `dataLayer`).
- [x] Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel (Production + Preview) — done 2026-12-10.
- [ ] In GA4: mark `generate_lead` and `click_phone` as key events; keep Enhanced Measurement history page views on.
- [ ] Vercel Domains: apex primary, `www` redirects to apex. Verify Search Console + Bing and submit the sitemap.
- [ ] Expand the 4 service pages to 600–900 words with owner-supplied details and a visible FAQ.
- [ ] Owner to confirm whether cabinet painting, drywall repair and commercial painting are separate services; add pages only for confirmed ones.

## In Progress

(No tasks currently in progress.)

## Completed

- [x] Curated service-area town list — completed 2026-12-15. One `SERVICE_AREAS` list (owner-approved) drives the home section (with county anchors), About, Contact, footer links and the JSON-LD `areaServed`. Replaces the two lists that had drifted apart.
- [x] SEO / performance / production-readiness audit — completed 2026-12-10. One canonical host (www → apex), canonicals and share tags on every page, server-rendered JSON-LD with breadcrumbs, rewritten titles and descriptions, image proxy locked down, and GA4 lead/click tracking (off until a Measurement ID is set). 465 tests pass. Open items are in `SEO-AUDIT.md` §5–§6 and below.

- [x] "Website built by Codexium" credit in the footer — completed 2026-11-30

- [x] Facebook and Instagram icons in the sticky header on every page — completed 2026-11-30

- [x] Footer and JSON-LD link the new Facebook page and the Instagram profile — completed 2026-11-30

- [x] 2026-11-21 -- Site redesign (PR feature/site-redesign): new design system, rebuilt home page, shared PageHero/CTA, CSS-only responsive header. 421/421 tests on production build.

- [x] 2026-11-21 -- Added og-image.jpg + favicons (PR fix/og-image-favicons). Facebook share cards now show a picture.
- [x] 2026-11-21 -- Live test of the quote form: `/api/contact` returned success via SMTP in production.

- [x] Initial Next.js 14 project setup with TypeScript and Tailwind CSS
- [x] All core pages built (Home, Services, Gallery, About, Contact)
- [x] Four service detail pages (Interior, Exterior, Powerwashing, Light Carpentry)
- [x] Sanity CMS integration for gallery with project schema
- [x] Contact form with client-side and server-side validation
- [x] Responsive design with mobile navigation
- [x] Schema.org structured data on all pages
- [x] OpenGraph and Twitter Card metadata
- [x] Dynamic sitemap and robots.txt
- [x] Playwright E2E test suite (initially ~166 tests; now 207 tests x 2 projects = 414 runs)
- [x] Component documentation (`docs/COMPONENT-GUIDE.md`)
- [x] Gallery management guide (`docs/GALLERY-GUIDE.md`)
- [x] SEO implementation guide (`docs/SEO-GUIDE.md`)
- [x] Testing patterns guide (`docs/testing/playwright.md`)
- [x] Contact form email delivery via Nodemailer SMTP; honest 503 when SMTP is not configured (2026-09-24, PR #2)
- [x] Custom Tailwind theme with CMG brand colors
- [x] Reusable UI component library (Button, Logo, ServiceCard, ProjectCard, BackToTop)
- [x] Environment variable template (`.env.local.example`)
- [x] Real project photography: 21 projects in `lib/projects.ts`, service header photos, AI-generated hero image; EXIF/GPS stripped (2026-09-24, PR #2)
- [x] Real business phone number (973) 462-7310 in `lib/constants.ts` (2026-09-24, PR #2)
- [x] Vercel deployment config (`vercel.json`) (2026-09-24, PR #3)
- [x] Domain cmgpaintinganddesign.com live on Vercel with HTTPS (DNS at GoDaddy) (2026-09-24)
- [x] About page rewrite with fact-checked story; team photo placeholder replaced with a real project photo (2026-09-24, PR #4)
- [x] Privacy Policy page `/privacy` for Meta lead ads (2026-09-24, PR #5)
- [x] Remove street address and ZIP site-wide + guard test `tests/no-street-address.spec.ts` (2026-09-24, PR #6)
- [x] Docs sync with current code and live site; street address removed from docs (2026-09-25)
