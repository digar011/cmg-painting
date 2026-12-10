import { test, expect } from '@playwright/test';

const SITE = 'https://cmgpaintinganddesign.com';
const pages = [
  '/',
  '/services',
  '/services/interior-painting',
  '/services/exterior-painting',
  '/services/powerwashing',
  '/services/light-carpentry',
  '/gallery',
  '/about',
  '/contact',
  '/privacy',
];

test.describe('SEO audit regressions (2026-12)', () => {
  for (const path of pages) {
    test(`${path}: self canonical, one h1, server-rendered JSON-LD, no doubled brand`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      expect(canonical).toBe(path === '/' ? SITE : `${SITE}${path}`);
      expect(html.match(/<h1[\s>]/g)?.length ?? 0).toBe(1);
      // JSON-LD must be in the initial HTML, not injected after hydration.
      expect(html).toMatch(/<script type="application\/ld\+json">/);
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      expect(title).not.toMatch(/CMG Painting and Design.*CMG Painting and Design/);
      expect(title.length).toBeLessThanOrEqual(65);
      expect(html).toMatch(/<meta property="og:image" content="[^"]+og-image\.jpg"/);
    });
  }

  test('www host permanently redirects to the apex domain', async ({ request }) => {
    const res = await request.get('/about', {
      headers: { host: 'www.cmgpaintinganddesign.com' },
      maxRedirects: 0,
    });
    expect([301, 308]).toContain(res.status());
    expect(res.headers()['location']).toBe(`${SITE}/about`);
  });
});
