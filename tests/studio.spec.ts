import { test, expect } from '@playwright/test';

/**
 * Sanity Studio at /studio (gallery CMS). Private: never indexed. Without a Sanity project
 * configured it shows a clear "not configured" page instead of a broken Studio.
 */
test.describe('Sanity Studio route', () => {
  test('/studio exists and is noindex', async ({ page }) => {
    const response = await page.goto('/studio');
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
  });

  test('shows the Studio, or a clear message when Sanity is not configured', async ({ page }) => {
    await page.goto('/studio');
    const notConfigured = page.getByTestId('studio-not-configured');
    if (await notConfigured.count()) {
      await expect(notConfigured).toContainText('NEXT_PUBLIC_SANITY_PROJECT_ID');
    } else {
      // Configured build: the Studio app mounts (login screen or workspace).
      await expect(page.locator('[data-ui], #sanity')).not.toHaveCount(0, { timeout: 30_000 });
    }
  });

  test('robots.txt keeps crawlers out of the Studio', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();
    expect(body).toMatch(/Disallow: \/studio\//);
  });

  test('the Studio does not send Google Analytics hits', async ({ page }) => {
    const hits: string[] = [];
    await page.route(/google-analytics\.com\/g\/collect/, (route) => {
      hits.push(route.request().url());
      return route.fulfill({ status: 204 });
    });
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    expect(hits).toHaveLength(0);
  });
});
