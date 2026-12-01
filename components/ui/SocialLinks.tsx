import { SITE_CONFIG } from '@/lib/constants';

const SOCIAL_ICONS = {
  facebook:
    'M13.5 8.5V6.75c0-.83.67-1.5 1.5-1.5H17V2.5h-2c-2.48 0-4.5 2.02-4.5 4.5V8.5H8.5v2.75h2v10.25h3V11.25h2.85L17 8.5h-3.5z',
  instagram:
    'M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2zm0 1.8c-3.15 0-3.5.01-4.74.07-.97.04-1.5.2-1.85.34-.46.18-.8.4-1.15.75-.35.35-.57.69-.75 1.15-.14.35-.3.88-.34 1.85C3.11 8.5 3.1 8.85 3.1 12s.01 3.5.07 4.74c.04.97.2 1.5.34 1.85.18.46.4.8.75 1.15.35.35.69.57 1.15.75.35.14.88.3 1.85.34 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c.97-.04 1.5-.2 1.85-.34.46-.18.8-.4 1.15-.75.35-.35.57-.69.75-1.15.14-.35.3-.88.34-1.85.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.04-.97-.2-1.5-.34-1.85a3.1 3.1 0 0 0-.75-1.15 3.1 3.1 0 0 0-1.15-.75c-.35-.14-.88-.3-1.85-.34C15.5 4.01 15.15 4 12 4zm0 3.05a4.95 4.95 0 1 1 0 9.9 4.95 4.95 0 0 1 0-9.9zm0 8.15a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm6.3-8.35a1.16 1.16 0 1 1-2.32 0 1.16 1.16 0 0 1 2.32 0z',
} as const;

const SOCIAL_NAMES: Record<keyof typeof SOCIAL_ICONS, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
};

// Only profiles with a URL in SITE_CONFIG.social are shown.
export const socialLinks = (Object.keys(SOCIAL_ICONS) as (keyof typeof SOCIAL_ICONS)[])
  .map((key) => ({ name: SOCIAL_NAMES[key], href: SITE_CONFIG.social[key] as string, icon: SOCIAL_ICONS[key] }))
  .filter((link) => link.href);

interface SocialLinksProps {
  /** `header`: compact icons in the top bar. `footer`: outlined circles. */
  variant: 'header' | 'footer';
  className?: string;
}

const STYLES = {
  header:
    'inline-flex h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-cmg-ink transition-colors duration-200 hover:bg-cmg-sand hover:text-cmg-royal',
  footer:
    'inline-flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-inset ring-cmg-ink/20 text-cmg-ink transition-colors duration-200 hover:bg-cmg-royal hover:text-white hover:ring-cmg-royal',
} as const;

/** Facebook and Instagram icon links, shared by the header and footer. */
export default function SocialLinks({ variant, className = '' }: SocialLinksProps) {
  if (socialLinks.length === 0) return null;
  return (
    <div className={`flex items-center ${variant === 'header' ? 'gap-0' : 'gap-3'} ${className}`} data-testid={`${variant}-social`}>
      {socialLinks.map((social) => (
        <a
          key={social.name}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          className={STYLES[variant]}
          aria-label={`CMG Painting and Design on ${social.name}`}
          data-testid={`${variant}-social-${social.name.toLowerCase()}`}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={social.icon} />
          </svg>
        </a>
      ))}
    </div>
  );
}
