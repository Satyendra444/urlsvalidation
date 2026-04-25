import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: parent-auto-rickshaws-price-sitemap', () => {
  test('Validate URLs in parent-auto-rickshaws-price-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/parent-auto-rickshaws-price-sitemap.xml', browser, request);
  });
});
