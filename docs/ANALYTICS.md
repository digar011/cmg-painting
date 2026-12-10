# Analytics (Google Analytics 4)

Last reviewed: 2026-12-10

## Setup

| Item | Value |
|---|---|
| Tag | Google tag (gtag.js) for GA4, loaded with `next/script` (`afterInteractive`) |
| Measurement ID | `G-CLJBR7VW63`, set as `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel (Production + Preview) |
| Code | `components/analytics/GoogleAnalytics.tsx` (loader), `lib/analytics.ts` (ID + `trackEvent`), `components/analytics/ContactClickTracker.tsx` (click events), `components/forms/ContactForm.tsx` (lead event) |
| Mounted in | `app/layout.tsx` (root layout, so every public page) |
| Tests | `tests/analytics.spec.ts` |

This is the same tag Google's install instructions give ("paste right after `<head>`"), rendered the Next.js way. The ID is read from the environment, not hardcoded.

**Do not also install the Google Tag Manager container** (`GTM-KLXHKGNC`) or paste the raw snippet anywhere. They point at the same GA4 property and would count every visit twice. Use one or the other; this site uses gtag.js.

## Environment variable

| Variable | Required | Example | Effect |
|---|---|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No | `G-CLJBR7VW63` | Turns GA on. Missing, empty or not a `G-` ID means no Google script loads and every `trackEvent` call is a no-op. |

It's read at **build time** (`NEXT_PUBLIC_`). After changing it in Vercel, redeploy. Locally, put it in `.env.local` only to test GA; leave it unset for normal development and tests, so no test traffic reaches the real property.

## What is tracked

| Event | When | Parameters |
|---|---|---|
| `page_view` | First load (gtag `config`) and every client-side navigation (GA4 Enhanced Measurement, history changes) | Standard GA fields |
| `generate_lead` | Contact form submitted **and** the server confirmed it (2xx + `success`) | `form_id: "contact"` |
| `click_phone` | Any `tel:` link | (none; GA records the page as `page_location` on every hit) |
| `click_email` | Any `mailto:` link | (none) |
| `cta_click` | Any link to `/contact` (the primary "request an estimate/quote" action) | `cta_id` (the link's `data-testid`, or `contact_link`), `cta_text` (button label) |

Appointment booking: the site has no booking or scheduling tool (no Calendly or similar). Walkthroughs are requested through the contact form, so `generate_lead` is the booking conversion. If a booking tool is added, send `book_appointment` from its confirmation callback.

### Page views and duplicates
- Client-side navigation (Next.js `<Link>`) is counted by GA4 Enhanced Measurement's **"Page changes based on browser history events"**. It's on by default. **Keep it on** in GA4 → Admin → Data streams → Web → Enhanced measurement → Page views → Advanced settings. The code deliberately sends no manual `page_view`, so each navigation is counted once.
- Verified 2026-12-10 on a production build with the real ID (hits intercepted, nothing sent to Google): one gtag.js request and one script tag per page load; one `page_view` on load; exactly one more after a client-side navigation.
- The init script refuses to run twice (`window.__ga4Configured`), and `next/script` dedupes by `id`.

## Privacy

- **No personal data is sent.** Events carry only fixed names, page paths and button labels. Phone numbers, email addresses and form values are never passed. `tests/analytics.spec.ts` fails if a payload contains an email or phone number, or the values typed into the form.
- **No form values in URLs.** The contact form has `method="post"`, so a submit that happens before the page's JavaScript loads can't put fields in the query string. As a second guard, the GA init strips the query string before GA reads the URL if it contains `name`, `email`, `phone` or `message`.
- **Private areas:** `/studio` (and `/admin` where present) don't load GA config.
- **Google signals and ad personalization are off** (`allow_google_signals: false`, `allow_ad_personalization_signals: false`). GA is used for traffic and lead measurement only.
- **Consent:** the site has no cookie-consent banner. It serves US visitors, and the privacy policy (`/privacy`) discloses Google Analytics and its cookies. If ads remarketing is ever enabled, or the site targets EU/UK visitors, add a consent banner with Google Consent Mode v2 before turning it on.

## GA4 property settings (manual)

1. Admin → Events → mark `generate_lead` as a **key event**. `click_phone` too: phone calls are leads.
2. Admin → Data streams → Web → Enhanced measurement: keep **Page views (history changes)** on.
3. Admin → Data settings → Data retention: 14 months.
4. Admin → Data streams → Configure tag settings → List unwanted referrals / internal traffic: define your office IP as internal traffic if wanted.
5. Preview deployments also send data (the variable is set for Preview). Filter on hostname `cmgpaintinganddesign.com` in reports, or remove the Preview value in Vercel if that's not wanted.

## Verify after deploy

- GA4 → Reports → Realtime: open the site and click around. Page views should appear within about 30 s.
- Chrome DevTools → Network: filter `collect`. You should see one `en=page_view` per page.
- Click a phone link, then check Realtime → Event count for `click_phone`.
