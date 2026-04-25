import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: auto-rickshaws-review-sitemap', () => {
  test('Validate URLs in auto-rickshaws-review-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/auto-rickshaws-review-sitemap.xml', browser, request);
  });
});
