import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: trucks-variant-sitemap', () => {
  test('Validate URLs in trucks-variant-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/trucks-variant-sitemap.xml', browser, request);
  });
});
