'use client';

import { useSyncExternalStore } from 'react';

// Scroll position is external browser state: subscribe to it instead of copying it into
// component state from an effect. The server snapshot (hidden) is also used while hydrating.
function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}
const getSnapshot = () => window.scrollY > 300;
const getServerSnapshot = () => false;

export default function BackToTop() {
  const isVisible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      data-testid="back-to-top"
      className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-cmg-ink text-white shadow-glass-xl transition-transform duration-200 hover:-translate-y-0.5"
      aria-label="Back to top"
    >
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 10l7-7m0 0l7 7m-7-7v18"
        />
      </svg>
    </button>
  );
}
