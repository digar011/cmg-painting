import { PROJECTS } from '@/lib/projects';
import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { projectsQuery } from '@/sanity/lib/queries';
import JsonLd from '@/components/seo/JsonLd';
import GalleryClient from './GalleryClient';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cmgpaintinganddesign.com';
const pageTitle = 'Painting Project Gallery';
const pageDescription =
  'Photos of completed CMG painting projects in Morris, Essex, Union and Sussex counties, NJ: interior and exterior painting, power washing and carpentry.';

export const metadata: Metadata = pageMeta({
  title: pageTitle,
  description: pageDescription,
  path: '/gallery',
});

export const revalidate = 60;

interface SanityProject {
  _id: string;
  title: string;
  slug: string;
  category: string;
  location: string;
  description: string;
  mainImage: {
    asset: {
      _ref: string;
    };
  };
  featured: boolean;
}

export default async function GalleryPage() {
  const isProduction = process.env.NODE_ENV === 'production';
  const hasSanityConfig = isProduction && Boolean(
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && process.env.NEXT_PUBLIC_SANITY_DATASET
  );
  let projects: SanityProject[] = [];

  if (hasSanityConfig) {
    try {
      const { client } = await import('@/sanity/lib/client');
      projects = await client.fetch(projectsQuery);
    } catch (error) {
      console.error('Error fetching projects from Sanity:', error);
    }
  }

  const formattedProjects = projects.length > 0
    ? projects.map((project) => ({
        id: project._id,
        title: project.title,
        category: project.category,
        location: project.location || '',
        description: project.description || '',
        mainImage: project.mainImage,
        imageSrc: '',
        imageAlt: project.title,
      }))
    : [...PROJECTS];

  const gallerySchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/gallery#webpage`,
    url: `${siteUrl}/gallery`,
    name: pageTitle,
    description: pageDescription,
    about: {
      "@id": `${siteUrl}#localbusiness`,
    },
  };

  return (
    <>
      <JsonLd data={gallerySchema} />
      <GalleryClient projects={formattedProjects} />
    </>
  );
}
