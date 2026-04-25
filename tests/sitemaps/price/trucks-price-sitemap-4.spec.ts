import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: trucks-price-sitemap-4', () => {
  test('Validate URLs in trucks-price-sitemap-4', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/trucks-price-sitemap-4.xml', browser, request);
  });
});
