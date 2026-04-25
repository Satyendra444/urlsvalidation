import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-buses-dealers', () => {
  test('Validate URLs in sitemap-buses-dealers', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/dealers-sitemap/sitemap-buses-dealers.xml', browser, request);
  });
});
