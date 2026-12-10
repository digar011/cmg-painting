import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import ServicesOverview from '@/components/sections/ServicesOverview';
import WhyCMG from '@/components/sections/WhyCMG';
import CTA from '@/components/sections/CTA';
import BeforeAfter from '@/components/sections/BeforeAfter';
import RecentWork from '@/components/sections/RecentWork';
import JsonLd from '@/components/seo/JsonLd';
import ServiceArea from '@/components/sections/ServiceArea';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cmgpaintinganddesign.com';
const pageTitle = 'Morris County NJ House Painters | CMG Painting and Design';
const pageDescription =
  'Locally owned painting company in Randolph, NJ. Interior and exterior painting, power washing and light carpentry across Morris, Essex, Union and Sussex counties.';

export const metadata: Metadata = {
  ...pageMeta({ title: pageTitle, description: pageDescription, path: '/' }),
  // The root page is not wrapped by the layout's title template, so the full title is used as-is.
  title: { absolute: pageTitle },
  openGraph: {
    ...pageMeta({ title: pageTitle, description: pageDescription, path: '/' }).openGraph,
    title: pageTitle,
  },
};

export default function Home() {
  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/#webpage`,
    url: siteUrl,
    name: pageTitle,
    description: pageDescription,
    about: {
      "@id": `${siteUrl}#localbusiness`,
    },
    publisher: {
      "@id": `${siteUrl}#localbusiness`,
    },
  };

  return (
    <>
      <JsonLd data={homeSchema} />
      <Header />
      <main id="main">
        <Hero />
        <ServicesOverview />
        <BeforeAfter />
        <RecentWork />
        <WhyCMG />
        <ServiceArea />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
