import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: auto-rickshaws-model-sitemap', () => {
  test('Validate URLs in auto-rickshaws-model-sitemap', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/model-sitemap/auto-rickshaws-model-sitemap.xml', browser, request);
  });
});
