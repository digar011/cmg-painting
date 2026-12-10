import type { Metadata } from 'next';

const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'CMG Painting and Design - Professional Painting Services',
};

type PageMetaArgs = {
  /** Page title without the brand; the root layout template appends "| CMG Painting and Design". */
  title: string;
  description: string;
  /** Path starting with "/", resolved against metadataBase. */
  path: string;
};

/**
 * Per-page metadata with a self-referencing canonical and complete Open Graph / Twitter tags.
 * Next.js replaces (does not merge) a parent's openGraph object, so images are set here too.
 */
export function pageMeta({ title, description, path }: PageMetaArgs): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | CMG Painting and Design`,
      description,
      url: path,
      siteName: 'CMG Painting and Design',
      images: [OG_IMAGE],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | CMG Painting and Design`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cmgpaintinganddesign.com';

/** BreadcrumbList JSON-LD: Home > ...crumbs. Each crumb path starts with "/". */
export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  const all = [{ name: 'Home', path: '' }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}
