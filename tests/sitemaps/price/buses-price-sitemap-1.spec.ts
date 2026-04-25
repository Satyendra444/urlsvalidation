import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: buses-price-sitemap-1', () => {
  test('Validate URLs in buses-price-sitemap-1', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/buses-price-sitemap-1.xml', browser, request);
  });
});
