import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-buses-servicecenter', () => {
  test('Validate URLs in sitemap-buses-servicecenter', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/servicecenters-sitemap/sitemap-buses-servicecenter.xml', browser, request);
  });
});
