import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: buses-price-sitemap', () => {
  test('Validate URLs in buses-price-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/buses-price-sitemap.xml', browser, request);
  });
});
