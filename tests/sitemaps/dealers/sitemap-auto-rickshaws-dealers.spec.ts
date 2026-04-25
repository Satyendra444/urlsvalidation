import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-auto-rickshaws-dealers', () => {
  test('Validate URLs in sitemap-auto-rickshaws-dealers', async ({ browser, request }) => {
    test.setTimeout(50 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/dealers-sitemap/sitemap-auto-rickshaws-dealers.xml', browser, request);
  });
});
