import { test } from '@playwright/test';
import { validateSitemap } from '../../utils/sitemap-validator';

test.describe('Sitemap Validation: sitemap-electric-charging-stations', () => {
  test('Validate URLs in sitemap-electric-charging-stations', async ({ browser, request }) => {
    test.setTimeout(30 * 60 * 1000); // 30 minutes timeout
    await validateSitemap('https://dev.91trucks.com/sitemap/electric-charging-sitemaps/sitemap-electric-charging-stations.xml', browser, request);
  });
});
