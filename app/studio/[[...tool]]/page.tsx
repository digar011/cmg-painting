import StudioClient from './StudioClient';

// Sanity Studio (gallery CMS). The page shell is static; the Studio itself runs in the browser.
export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{ tool: [] }];
}

export default function StudioPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-cmg-ink" data-testid="studio-not-configured">
        <h1 className="mb-4">CMS not configured</h1>
        <p>
          Sanity Studio needs <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and{' '}
          <code>NEXT_PUBLIC_SANITY_DATASET</code>. Set them in Vercel and redeploy. Until then the gallery
          shows the built-in project photos.
        </p>
      </main>
    );
  }
  return <StudioClient />;
}
