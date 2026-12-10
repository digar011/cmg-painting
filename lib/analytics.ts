declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const rawId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

/**
 * GA4 measurement ID, read from NEXT_PUBLIC_GA_MEASUREMENT_ID at build time.
 * Undefined when the variable is missing or not a GA4 ID (G-XXXXXXX): analytics then stays off.
 * The format check also keeps anything but an ID out of the inline script.
 */
export const GA_MEASUREMENT_ID = rawId && /^G-[A-Z0-9]{4,20}$/.test(rawId) ? rawId : undefined;

type EventParams = Record<string, string | number | boolean>;

/**
 * Sends a GA4 event when GA is loaded; otherwise a no-op.
 * Never pass personal data (names, emails, phone numbers, message text) in params.
 */
export function trackEvent(name: string, params?: EventParams) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}
