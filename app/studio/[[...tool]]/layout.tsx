import type { Metadata } from 'next';

// The CMS is private: keep it out of search results. (robots.ts also disallows /studio/.)
export const metadata: Metadata = {
  title: { absolute: 'CMG Painting and Design CMS' },
  robots: { index: false, follow: false },
};

export { viewport } from 'next-sanity/studio';

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div data-testid="studio-root">{children}</div>;
}
