# SEO, Performance & Production-Readiness Audit: CMG Painting and Design

- **Site:** https://cmgpaintinganddesign.com
- **Audit date:** 2026-12-10
- **Branch:** `feature/seo-audit-2026-12`. **Not deployed.** Production changes only after the PR is reviewed and merged.
- **Stack:** Next.js 14.2 (App Router, all pages statically generated), Tailwind, Sanity (gallery CMS), Vercel.

**How to read this report:**
- **Verified** means measured or tested in this audit (live crawl, local production build, Lighthouse, Playwright).
- **Recommendation** means not implemented, usually because it needs the owner's input, an account or a decision.
- **Assumption** means believed true but not tested.

Every issue is ranked **Critical**, **High**, **Medium** or **Low**.

---

## 1. Executive summary

The site was already fast and accessible: Lighthouse scored 99–100 in every category on the live homepage. The problems were in how search engines read it.

- **Duplicate host (High).** `www.` and the bare domain both served every page with a 200, so Google could index two copies of the site.
- **No canonical tags on 8 of 10 pages (High).** Nothing told Google which URL was the real one.
- **Structured data invisible in the HTML (High).** All JSON-LD was injected by JavaScript after the page loaded (`next/script` with `afterInteractive`). Google can sometimes still read it, but Bing, social crawlers and AI answer engines usually can't.
- **Brand repeated in titles (Medium).** Six titles read "… | CMG Painting and Design | CMG Painting and Design".
- **Wrong share preview on most pages (Medium).** Social cards pointed `og:url` at the homepage, and the About page had no share image.
- **Open image proxy (Medium, security).** The image optimizer accepted images from any host on the internet.
- **No analytics or conversion tracking at all (High, business).**

All of these are fixed on the branch. GA4 (`G-CLJBR7VW63`) is implemented and its ID is set in Vercel. It starts collecting once this branch is deployed.

**Critical item outside SEO (resolved 2026-12-10):** `npm audit` reported a critical advisory for `next@14.2.16`, plus high/critical advisories in Sanity tooling, `nodemailer` and others. With the owner's approval the majors were upgraded on this branch; `npm audit --omit=dev` is now 0 critical / 0 high. See §5 and §10.

---

## 2. Baseline (before), live production, 2026-12-10

| Check | Result |
|---|---|
| Lighthouse mobile (homepage) | Perf 99 · A11y 100 · Best Practices 100 · SEO 100 · LCP 2.0 s · CLS 0 · TBT 0 ms |
| Lighthouse desktop (homepage) | Perf 100 · A11y 100 · BP 100 · SEO 100 · LCP 0.4 s |
| `http://` → `https://` | 308 ✅ |
| `https://www.` | **200, no redirect** ❌ (duplicate host) |
| robots.txt | ✅ allows `/`, blocks `/api/` and `/studio/`, points to the sitemap |
| sitemap.xml | ✅ 10 URLs, all 200; `lastModified` set to "now" on every request (meaningless to Google) |
| Unknown URL | 404 ✅ |
| Canonical tag | **Missing on 8/10 pages** ❌ |
| Titles | 7 outside 25–65 chars; homepage 102 chars; 6 with the brand twice ❌ |
| Meta descriptions | 3 over 165 chars |
| H1 | Exactly one per page ✅ |
| Heading order | `/gallery` and `/contact` jumped from H1 to H3 |
| JSON-LD in server HTML | **None** (all client-injected) ❌ |
| Open Graph | `og:url` = homepage on all pages except About; About had no `og:image` |
| Broken links | None found (10 internal pages, 3 external links) |
| Analytics | None installed |

Field data (CrUX, real visitors) is not available for this domain: traffic is below the CrUX threshold. The numbers above are lab measurements.

---

## 3. Issues found and resolved (verified)

| # | Priority | Issue | Fix | Files |
|---|---|---|---|---|
| 1 | High | `www.` served a full duplicate of the site | 308 permanent redirect from `www.cmgpaintinganddesign.com/*` to the apex domain | `next.config.js` |
| 2 | High | No canonical tags | Self-referencing canonical on every page via a new `pageMeta()` helper | `lib/seo.ts` (new), every `app/**/page.tsx` |
| 3 | High | JSON-LD injected client-side only | New server component `JsonLd` renders `<script type="application/ld+json">` into the static HTML; replaced all 10 `next/script` blocks | `components/seo/JsonLd.tsx` (new), `app/layout.tsx`, all pages |
| 4 | Medium | Titles: too long, or brand twice | Rewritten around each page's search intent; the template adds the brand once (all now 50–65 chars) | all pages |
| 5 | Medium | 3 meta descriptions over 165 chars | Rewritten to 140–160 chars | `app/page.tsx`, `app/services/page.tsx`, `app/gallery/page.tsx` |
| 6 | Medium | `og:url` wrong, About missing `og:image` | `pageMeta()` sets title, description, URL and the 1200×630 image on every page | `lib/seo.ts` |
| 7 | Medium | Image optimizer allowed any remote host (`hostname: '**'`) | Restricted to `cdn.sanity.io` | `next.config.js` |
| 8 | Low | Heading jumps H1 → H3 on gallery and contact | Added visually hidden section H2s ("Completed projects", "Ways to reach us") | `app/gallery/GalleryClient.tsx`, `app/contact/page.tsx` |
| 9 | Low | No breadcrumbs in search results | `BreadcrumbList` JSON-LD on the 4 service pages; `areaServed` typed as `AdministrativeArea` and `serviceType` added | `lib/seo.ts`, `app/services/*/page.tsx` |
| 10 | Low | Sitemap `lastModified` = request time | Removed (an always-new date is ignored by Google); privacy priority lowered | `app/sitemap.ts` |
| 11 | Low | Footer credit linked to `www.codexium.ai` (redirect hop) | Links straight to `https://codexium.ai` | `components/layout/Footer.tsx` |
| 12 | High (business) | No analytics or conversion events | GA4 (`G-CLJBR7VW63`, set in Vercel Production + Preview) via `components/analytics/GoogleAnalytics.tsx`, off when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is missing. Client-side navigations are counted once (Enhanced Measurement), with no duplicate tag. Adds `cta_click` on "Request a free estimate" links. The form now uses `method="post"`, and query strings carrying form fields are stripped before GA reads the URL. The privacy policy now discloses GA. Full details in `docs/ANALYTICS.md`. Adds a `generate_lead` event on successful form submit and `click_phone` / `click_email` events for `tel:` and `mailto:` clicks. No personal data is sent. | `app/layout.tsx`, `lib/analytics.ts` (new), `components/analytics/ContactClickTracker.tsx` (new), `components/forms/ContactForm.tsx`, `.env.local.example` |

### New page titles

| Page | Title |
|---|---|
| `/` | Morris County NJ House Painters \| CMG Painting and Design |
| `/services` | Painting Services in Northern NJ \| CMG Painting and Design |
| `/services/interior-painting` | Interior Painting in Morris County, NJ \| CMG Painting and Design |
| `/services/exterior-painting` | Exterior Painting in Northern NJ \| CMG Painting and Design |
| `/services/powerwashing` | Power Washing Services in Northern NJ \| CMG Painting and Design |
| `/services/light-carpentry` | Light Carpentry & Trim Repair in NJ \| CMG Painting and Design |
| `/gallery` | Painting Project Gallery \| CMG Painting and Design |
| `/about` | About Our Randolph, NJ Painting Company \| CMG Painting and Design |
| `/contact` | Contact Us for a Free Consultation \| CMG Painting and Design |

The power washing title uses "Power Washing" (two words). That spelling is searched far more often. The URL `/services/powerwashing` is unchanged, so no redirect is needed.

### Address rule respected

There's no street address or ZIP anywhere: in markup, schema or copy. Locality is "Randolph, NJ" only. The existing guard test `tests/no-street-address.spec.ts` still passes.

---

## 4. Validation results (verified)

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ 0 errors |
| `next lint` | ✅ 0 warnings, 0 errors |
| `next build` | ✅ all 13 routes statically generated |
| Playwright (chromium + mobile projects) | ✅ **465 passed**, 0 failed. Includes the new `tests/seo.spec.ts` (11 tests) and `tests/analytics.spec.ts` (4 tests). |
| Local crawl of production build | ✅ 10/10 pages: self canonical, one H1, title ≤ 65, description 70–165, `og:image`, server-rendered JSON-LD, no heading jumps |
| `www` host on local build | ✅ 308 → `https://cmgpaintinganddesign.com/about` |
| JSON-LD types in HTML | HousePainter, WebSite, WebPage, Service ×4, BreadcrumbList ×4, AboutPage, ContactPage |

Three test assertions were updated to match intended changes: two title patterns, and the footer link now pointing to `codexium.ai`.

**Structured data:** The JSON-LD parses as valid JSON and uses real schema.org types and properties. I couldn't run Google's Rich Results Test from here because it needs a public URL. Run it on the preview deployment (see §7).

### Lighthouse after (local production build, homepage)

Median of 3 mobile runs, plus 1 desktop run. `master` and this branch were measured on the same machine, under identical conditions.

| Build | Mobile perf | A11y | BP | SEO | LCP | CLS | Desktop perf |
|---|---|---|---|---|---|---|---|
| `master` (before) | 88 | 100 | 100 | 100 | 3.9 s | 0 | 100 |
| this branch (after) | 88 | 100 | 100 | 100 | 3.8 s | 0 | 100 |

The two builds score the same: this branch doesn't change performance, as intended. Local mobile LCP is higher than production (2.0 s) because production serves images from Vercel's CDN cache.

Lab results from the local build are not directly comparable to the live baseline, which went through the Vercel CDN. Both are in the 99–100 range; this branch makes no performance-relevant changes beyond moving JSON-LD into the HTML (about 1 KB).

---

## 5. Remaining issues (not fixed)

| Priority | Issue | Why not fixed | Next step |
|---|---|---|---|
| ~~**Critical**~~ ✅ Resolved 2026-12-10 | ~~`next@14.2.16` has a published security advisory. Sanity CLI tooling, `nodemailer`, `tar` and `cross-spawn` also have high/critical advisories (`npm audit --omit=dev`: 4 critical, 28 high).~~ | Owner approved the major upgrades. | Done on this branch: Next 14.2.16 → 16.5.1, React 18 → 19.3.1, Sanity 3.99 → 7.0.0, next-sanity 9 → 13.5.2, `@sanity/client` 6 → 8.18.0, nodemailer 6 → 10.6.6, plus `npm audit fix` and scoped `overrides` for `ws`, `tar`, `js-yaml`, `smol-toml` inside the Sanity CLI. `npm audit --omit=dev` now: **0 critical, 0 high, 18 moderate** (all in Sanity CLI tooling that the site never runs). See CHANGELOG. |
| High | Service pages are thin (195–255 words) | Real content must come from the owner (prices, products, process, warranty) and must not be invented | See §8 for the content brief per page |
| Medium | No dedicated pages for cabinet painting, drywall repair or commercial painting | The site mentions cabinets (interior page) and commercial work (About page) but has no detail on scope. Inventing service pages would be inaccurate. | Owner confirms the scope, then add `/services/cabinet-painting`, `/services/drywall-repair` and `/services/commercial-painting` |
| Medium | Gallery captions are short (the 20 real projects in `lib/projects.ts`; Sanity is not configured in production) | Captions must stay factual, and locations general for homeowner privacy | Add scope, surface and products used to each caption (no street-level locations) |
| Low | Uncommitted local changes to `.gitignore` (`.env*`) and `package-lock.json` were present before this audit | Not mine, so left untouched and not committed | Owner reviews |

---

## 6. Required manual configuration

1. **Vercel → Domains:** set `cmgpaintinganddesign.com` as primary and `www` to redirect to it. This doubles up the code redirect, which then becomes a fallback. Don't set it the other way round (apex → www), or it will loop with the code redirect.
2. **Google Analytics 4:** ✅ `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-CLJBR7VW63` is set in Vercel (Production + Preview), done 2026-12-10. Don't also install GTM container GTM-KLXHKGNC (double counting). In GA4, mark `generate_lead` and `click_phone` as key events.
3. **Google Search Console:** verify the domain property (DNS TXT), submit `https://cmgpaintinganddesign.com/sitemap.xml`, and request indexing for the homepage and service pages after deploy.
4. **Bing Webmaster Tools:** import from Search Console.
5. **Google Business Profile:** confirm the name "CMG Painting and Design", phone (973) 462-7310, website `https://cmgpaintinganddesign.com` (apex, no www), and service-area business with no street address shown. Categories: Painter (primary), Pressure washing service, Carpenter. Add the same counties as the site.
6. **Consent:** the site serves US visitors only and GA4 is off by default. If ads remarketing is added later, add a consent banner first.

---

## 7. Post-deploy checks

- Run Google's Rich Results Test on `/` and `/services/interior-painting`. Expect HousePainter, Service and BreadcrumbList with no errors.
- `curl -I https://www.cmgpaintinganddesign.com/about` should return 308 → apex.
- In Search Console, use URL Inspection on `/services/powerwashing` and check that the canonical Google picks is the apex URL.
- Re-run Lighthouse on mobile against production.

---

## 8. Keyword and content recommendations

Target intent is local and commercial. Use one primary topic per page and don't create city doorway pages.

| Page | Primary query | Supporting queries | Content to add (from the owner) |
|---|---|---|---|
| Home | house painters Morris County NJ | painting contractor Randolph NJ, painters near me | 3 short project stories with town names, a "how a job runs" summary (already present), a link to each service |
| Interior | interior painting Morris County NJ | cabinet painting, ceiling painting, trim painting | Prep steps, paint lines used (the site already names Sherwin-Williams / Benjamin Moore), typical timeline, FAQ (move furniture? smell? drying time?) |
| Exterior | exterior house painting NJ | deck staining, siding painting, cedar shingle staining | Season and temperature window, surface prep, wood repair, the cedar shingle before/after already on the homepage |
| Power washing | power washing Morris County NJ | deck cleaning, house washing, driveway cleaning | Soft wash vs pressure wash, surfaces, pre-paint washing |
| Light carpentry | trim repair NJ | crown molding installation, baseboard replacement, rotted wood repair | Rot repair before painting (a strong cross-sell) |
| New (if confirmed) | cabinet painting NJ; drywall repair Morris County; commercial painting NJ | — | Only if CMG offers these as distinct services |

Each service page should reach 600–900 words of specific, first-hand content, with 3–5 photos (alt text naming the room or surface and the town) and an FAQ. Add FAQPage JSON-LD only when the FAQ is visible on the page.

---

## 9. Local SEO and authority building (legitimate only)

**NAP consistency:** use "CMG Painting and Design · Randolph, NJ · (973) 462-7310" everywhere. No street address, per the owner's rule.

**Citations (free, relevant):**
- Google Business Profile
- Bing Places
- Apple Business Connect
- Yelp
- Nextdoor Business
- Angi
- Houzz
- BBB (paid accreditation is optional; a free listing is fine)
- Facebook (exists)
- Instagram (exists)
- Randolph Area Chamber of Commerce and Morris County Chamber (membership links)

**Manufacturer programs:** Sherwin-Williams PRO and Benjamin Moore contractor locators, if CMG qualifies. These are strong, relevant links.

**Partnerships:**
- Real-estate agents and property managers in Morris County (pre-listing paint refreshes)
- Local home-improvement bloggers
- Zenith Construction cross-referral, but only for genuinely complementary work. Don't use reciprocal link schemes.

**Reviews:** ask every happy client for a Google review, with a direct review link on the invoice. Never buy reviews or gate them. Don't add review or rating schema until the reviews are shown on the site and are real.

**Content:**
- Seasonal guides ("When is it too cold to paint a house in NJ?", "Cedar shingle staining: how often?")
- Before/after case pages for notable jobs

Avoid: purchased links, PBNs, mass directories, AI-spun city pages.

---

## 10. Prioritized roadmap

**Next 30 days**
1. ~~**Critical:** approve and ship the dependency security upgrade (Next.js first).~~ Done 2026-12-10 on this branch (Next 16, React 19, Sanity 7, nodemailer 10; audit 4 critical / 28 high → 0 / 0). Ships with this PR.
2. Merge this branch, then configure the Vercel primary domain and GA4 (§6).
3. Verify Search Console and Bing; submit the sitemap.
4. Clean up the Google Business Profile (§6.5) and start the review-request routine.

**Days 31–60**
5. Expand the 4 service pages to 600–900 words with owner-supplied details and FAQs.
6. Confirm the cabinet / drywall / commercial scope. Add pages only for confirmed services.
7. Build 6–8 citations (§9).

**Days 61–90**
8. Write up 6 gallery projects (town, scope, before/after, products used).
9. Publish 2 seasonal guides, and approach Chambers and paint-manufacturer locators.
10. Review Search Console queries and update titles or descriptions on pages with high impressions and low CTR.
