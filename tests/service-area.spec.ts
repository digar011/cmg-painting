import { test, expect, type Page } from '@playwright/test';
import { SERVICE_AREAS } from '../lib/service-area';

type Place = { '@type': string; name: string; containedInPlace?: { name: string } };

const EXPECTED: Record<string, string[]> = {
  'Morris County': [
    'Randolph', 'Morristown', 'Madison', 'Chatham', 'Parsippany', 'Rockaway', 'Dover',
    'Mine Hill', 'Denville', 'Florham Park', 'Mendham',
  ],
  'Essex County': ['Livingston', 'West Orange', 'Montclair', 'Millburn', 'Caldwell', 'Verona'],
  'Union County': ['Summit', 'Westfield', 'New Providence'],
  'Sussex County': ['Sparta', 'Hopatcong', 'Byram', 'Newton'],
};
const ALL_TOWNS = SERVICE_AREAS.flatMap((a) => a.towns.map((t) => `${t}, NJ`)).sort();

/** areaServed from the page's HousePainter JSON-LD (site-wide, in the layout). */
async function businessAreaServed(page: Page): Promise<Place[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const business = blocks
    .map((raw) => JSON.parse(raw) as { '@type'?: string; areaServed?: Place[] })
    .find((d) => d['@type'] === 'HousePainter');
  return business?.areaServed ?? [];
}

test.describe('SERVICE_AREAS data', () => {
  test('matches the owner-approved curated list', () => {
    expect(Object.fromEntries(SERVICE_AREAS.map((a) => [a.county, [...a.towns]]))).toEqual(EXPECTED);
  });
});

test.describe('HousePainter JSON-LD areaServed', () => {
  for (const path of ['/', '/contact', '/about']) {
    test(`${path} lists exactly the curated towns`, async ({ page }) => {
      await page.goto(path);
      const places = await businessAreaServed(page);
      expect(places.map((p) => p.name).sort()).toEqual(ALL_TOWNS);
      const randolph = places.find((p) => p.name === 'Randolph, NJ');
      expect(randolph?.containedInPlace?.name).toBe('Morris County, NJ');
    });
  }
});

test.describe('Home service-area section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('each county group has its anchor and towns', async ({ page }) => {
    for (const area of SERVICE_AREAS) {
      const group = page.locator(`#${area.anchor}`);
      await expect(group).toBeVisible();
      await expect(group).toContainText(area.towns.join(', '));
    }
  });

  test('has no "Ask us about your town" fallback', async ({ page }) => {
    await expect(page.getByTestId('home-service-area')).not.toContainText('Ask us about your town');
  });
});

test.describe('Footer service-area links', () => {
  test('each county link targets an anchor that exists on the home page', async ({ page }) => {
    await page.goto('/contact');
    const links = page.getByTestId('footer-areas').getByRole('link');
    await expect(links).toHaveCount(SERVICE_AREAS.length);
    for (const area of SERVICE_AREAS) {
      await expect(
        page.getByTestId('footer-areas').getByRole('link', { name: area.county.replace(' County', ' Co.') }),
      ).toHaveAttribute('href', `/#${area.anchor}`);
    }
    await links.first().click();
    await expect(page).toHaveURL(/\/#towns-morris-county$/);
    await expect(page.locator('#towns-morris-county')).toBeInViewport();
  });
});

test.describe('Contact page service areas', () => {
  test('lists the curated towns per county', async ({ page }) => {
    await page.goto('/contact');
    for (const area of SERVICE_AREAS) {
      const box = page.getByTestId(`service-area-${area.county.split(' ')[0].toLowerCase()}`);
      await expect(box.getByRole('listitem')).toHaveCount(area.towns.length);
    }
  });
});
