'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * One delegated click listener for GA4 events:
 * - click_phone: tel: links
 * - click_email: mailto: links
 * - cta_click:   links to /contact (the primary "request an estimate/quote" action)
 * Only the page path and a fixed CTA id/label are sent, never the phone number,
 * email address or anything a visitor typed.
 */
export default function ContactClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute('href') ?? '';
      const page_path = window.location.pathname;

      if (href.startsWith('tel:')) {
        trackEvent('click_phone', { page_path });
      } else if (href.startsWith('mailto:')) {
        trackEvent('click_email', { page_path });
      } else if (link.origin === window.location.origin && link.pathname === '/contact') {
        trackEvent('cta_click', {
          page_path,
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
