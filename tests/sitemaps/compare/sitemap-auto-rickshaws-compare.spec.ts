import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-auto-rickshaws-compare', () => {
  test('Validate URLs in sitemap-auto-rickshaws-compare', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/similar-model-sitemap/sitemap-auto-rickshaws-compare.xml', browser, request);
  });
});
