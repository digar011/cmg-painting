import { test, expect, type Page } from '@playwright/test';

/**
 * GA4 event wiring. A stub window.gtag records calls, so no real hits are sent.
 * (The real gtag.js only loads when NEXT_PUBLIC_GA_MEASUREMENT_ID is set at build time.)
 */
type Call = unknown[];
const NAME = 'Pat Tester';
const EMAIL = 'pat.tester@example.com';
const PHONE = '9735550199';

async function stubGtag(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __calls: unknown[][]; gtag: (...a: unknown[]) => void };
    w.__calls = [];
    w.gtag = (...args: unknown[]) => { w.__calls.push(args); };
    // Keep the test on the page: tracker listens in the capture phase, before this runs.
    document.addEventListener('click', (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (a) e.preventDefault();
    });
  });
}
// Events reach either the stub (build without an ID) or, when a measurement ID is built in,
// the real dataLayer: the GA init replaces window.gtag. Read both so the tests hold in either build.
const calls = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __calls?: unknown[][]; dataLayer?: ArrayLike<unknown>[] };
    return [...(w.__calls ?? []), ...(w.dataLayer ?? []).map((entry) => Array.from(entry))];
  });
const events = async (page: Page, name: string) =>
  (await calls(page)).filter((c: Call) => c[0] === 'event' && c[1] === name);
const clickFirst = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error('missing ' + sel);
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  }, selector);

test.describe('Analytics (GA4)', () => {
  // Never let a test send a real hit to Google Analytics, whatever the build.
  test.beforeEach(async ({ page }) => {
    await page.route(/google-analytics\.com\/g\/collect/, (route) => route.fulfill({ status: 204 }));
  });

  test('Google tag loads only with NEXT_PUBLIC_GA_MEASUREMENT_ID, once, and configures', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    if (html.includes('googletagmanager.com/gtag/js')) {
      // Built with an ID: no Tag Manager container alongside gtag.js (that would double-count).
      expect(html).not.toContain('googletagmanager.com/gtm.js');
      const tagRequests: string[] = [];
      page.on('request', (r) => {
        if (r.url().includes('googletagmanager.com/gtag/js')) tagRequests.push(r.url());
      });
      await page.route(/google-analytics\.com\/g\/collect/, (route) => route.fulfill({ status: 204 }));
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      expect(await page.locator('script[src*="googletagmanager.com/gtag/js"]').count()).toBe(1);
      expect(tagRequests).toHaveLength(1);
      // The inline init must run (a syntax error there would silently disable GA).
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { __ga4Configured?: boolean }).__ga4Configured))
        .toBe(true);
    } else {
      await page.goto('/');
      expect(await page.locator('script[src*="googletagmanager.com"]').count()).toBe(0);
    }
  });

  test('phone, email and contact CTA clicks send events without personal data', async ({ page }) => {
    await stubGtag(page);
    await page.goto('/privacy');
    await page.waitForLoadState('networkidle'); // listener attaches on hydration
    await clickFirst(page, 'a[href^="tel:"]');
    await clickFirst(page, 'a[href^="mailto:"]');
    await clickFirst(page, 'a[href="/contact"]');

    expect(await events(page, 'click_phone')).toHaveLength(1);
    expect(await events(page, 'click_email')).toHaveLength(1);
    const cta = await events(page, 'cta_click');
    expect(cta).toHaveLength(1);
    // The page is recorded by GA itself (page_location); the event names the CTA.
    expect(cta[0][2]).toHaveProperty('cta_id');

    const sent = JSON.stringify(await calls(page));
    expect(sent).not.toMatch(/@|\d{3}\D?\d{3}\D?\d{4}/); // no email or phone number in any payload
  });

  test('successful contact form submission sends generate_lead once, with no form values', async ({ page }) => {
    await stubGtag(page);
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) }),
    );
    await page.goto('/contact');
    await page.waitForLoadState('networkidle'); // submit handler attaches on hydration
    await page.getByTestId('input-name').fill(NAME);
    await page.getByTestId('input-email').fill(EMAIL);
    await page.getByTestId('input-phone').fill(PHONE);
    await page.getByTestId('input-service').selectOption('Interior Painting');
    await page.getByTestId('input-message').fill('Ceiling and trim');
    await page.getByTestId('submit-button').click();
    await expect.poll(async () => (await events(page, 'generate_lead')).length).toBe(1);
    const sent = JSON.stringify(await calls(page));
    for (const value of [NAME, EMAIL, PHONE]) expect(sent).not.toContain(value);
  });

  test('a failed submission does not send generate_lead', async ({ page }) => {
    await stubGtag(page);
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false }) }),
    );
    await page.goto('/contact');
    await page.waitForLoadState('networkidle'); // submit handler attaches on hydration
    await page.getByTestId('input-name').fill(NAME);
    await page.getByTestId('input-email').fill(EMAIL);
    await page.getByTestId('input-phone').fill(PHONE);
    await page.getByTestId('input-service').selectOption('Interior Painting');
    await page.getByTestId('input-message').fill('Ceiling and trim');
    await page.getByTestId('submit-button').click();
    await expect(page.locator('[data-testid="form-error"]')).toBeVisible();
    expect(await events(page, 'generate_lead')).toHaveLength(0);
  });
});
