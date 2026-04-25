import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-trucks-compare', () => {
  test('Validate URLs in sitemap-trucks-compare', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/similar-model-sitemap/sitemap-trucks-compare.xml', browser, request);
  });
});
