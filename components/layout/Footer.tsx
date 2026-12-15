import Link from 'next/link';
import Logo from '../ui/Logo';
import { SITE_CONFIG } from '@/lib/constants';
import SocialLinks from '../ui/SocialLinks';
import { SERVICE_AREAS, countyHref } from '@/lib/service-area';

const footerLinks = {
  services: [
    { name: 'Interior painting', href: '/services/interior-painting' },
    { name: 'Exterior painting', href: '/services/exterior-painting' },
    { name: 'Powerwashing', href: '/services/powerwashing' },
    { name: 'Light carpentry', href: '/services/light-carpentry' },
  ],
  company: [
    { name: 'About us', href: '/about' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy policy', href: '/privacy' },
  ],
  areas: SERVICE_AREAS.map((area) => ({
    name: area.county.replace(' County', ' Co.'),
    href: countyHref(area),
  })),
};

export default function Footer() {
  const tel = `tel:${SITE_CONFIG.phone.replace(/\D/g, '')}`;
  const columns = [
    { title: 'Services', testId: 'footer-services', links: footerLinks.services },
    { title: 'Company', testId: 'footer-company', links: footerLinks.company },
    { title: 'Service areas', testId: 'footer-areas', links: footerLinks.areas },
  ];

  return (
    <footer className="border-t border-cmg-line bg-cmg-sand text-cmg-ink" data-testid="site-footer">
      <div className="wrap py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <div data-testid="footer-logo">
              <Logo size="footer" />
            </div>
            <ul className="mt-6 space-y-1 text-base">
              <li>
                <a href={tel} className="link-draw inline-flex min-h-[44px] items-center text-cmg-ink">
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE_CONFIG.email}`} className="link-draw inline-flex min-h-[44px] items-center break-all text-cmg-ink">
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex min-h-[44px] items-center text-cmg-gray">
                {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}
              </li>
            </ul>
            <SocialLinks variant="footer" className="mt-4" />
          </div>

          {columns.map((col, i) => (
            <div key={col.title} data-testid={col.testId} className={i === 0 ? 'lg:col-span-3 lg:col-start-6' : 'lg:col-span-2'}>
              <h2 className="font-sans text-sm font-medium leading-snug tracking-normal text-cmg-gray">
                {col.title}
              </h2>
              <ul className="mt-3">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="link-draw inline-flex min-h-[44px] items-center text-base text-cmg-ink">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-cmg-ink/15 pt-6 text-sm text-cmg-gray lg:flex-row lg:items-center lg:justify-between">
          <p>&copy; {new Date().getFullYear()} CMG Painting and Design LLC</p>
          <p>Serving Morris, Essex, Union and Sussex counties, NJ</p>
          <p data-testid="footer-credit">
            Website built by{' '}
            <a
              href="https://codexium.ai"
              target="_blank"
              rel="noopener"
              className="link-draw inline-flex min-h-[44px] items-center font-medium text-cmg-ink lg:min-h-0"
            >
              Codexium
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
