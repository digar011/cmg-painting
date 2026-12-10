'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * One delegated click listener for GA4 events:
 * - click_phone: tel: links
 * - click_email: mailto: links
 * - cta_click:   links to /contact (the primary "request an estimate/quote" action)
 * Only the event name and a fixed CTA id/label are sent (GA adds the page itself), never the phone number,
 * email address or anything a visitor typed.
 */
export default function ContactClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute('href') ?? '';

      if (href.startsWith('tel:')) {
        trackEvent('click_phone');
      } else if (href.startsWith('mailto:')) {
        trackEvent('click_email');
      } else if (link.origin === window.location.origin && link.pathname === '/contact') {
        trackEvent('cta_click', {
          cta_id: link.dataset.testid ?? 'contact_link',
          cta_text: (link.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60),
        });
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
