import Script from 'next/script';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';

/**
 * Google Analytics 4 (gtag.js), rendered once in the root layout.
 *
 * - Off unless NEXT_PUBLIC_GA_MEASUREMENT_ID holds a valid G- ID.
 * - Page views: gtag sends the first one; later client-side navigations are counted by GA4
 *   Enhanced Measurement ("Page changes based on browser history events", on by default).
 *   We deliberately send no manual page_view, so each navigation is counted once.
 * - The init script guards against running twice, and next/script dedupes by id.
 * - /studio and /admin are private and not tracked.
 * - Contact-form field names in the query string are stripped before GA reads the URL.
 * - Google signals and ad personalization are off: the site has no consent banner and uses
 *   GA only for traffic and lead measurement.
 */
export default function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script
        id="ga4-gtag-js"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`(function () {
  if (window.__ga4Configured) return;
  var path = window.location.pathname;
  if (['/studio', '/admin'].some(function (p) { return path === p || path.indexOf(p + '/') === 0; })) return;
  window.__ga4Configured = true;
  // Never let form values reach GA: drop the query string if it carries contact-form fields
  // (e.g. a submit that happened before the page finished loading).
  if (/[?&](name|email|phone|message)=/i.test(window.location.search)) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.hash);
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', '${GA_MEASUREMENT_ID}', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
})();`}
      </Script>
    </>
  );
}
