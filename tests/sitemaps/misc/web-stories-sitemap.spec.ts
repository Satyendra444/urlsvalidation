import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: web-stories-sitemap', () => {
  test('Validate URLs in web-stories-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/web-stories-sitemap/web-stories-sitemap.xml', browser, request);
  });
});
