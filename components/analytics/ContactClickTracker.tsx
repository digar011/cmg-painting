'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * GA4 events for phone and email link clicks anywhere on the site (one delegated listener).
 * No personal data is sent: only the event name and the page the click happened on.
 */
export default function ContactClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute('href') ?? '';
      const page_path = window.location.pathname;
      if (href.startsWith('tel:')) trackEvent('click_phone', { page_path });
      else if (href.startsWith('mailto:')) trackEvent('click_email', { page_path });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
