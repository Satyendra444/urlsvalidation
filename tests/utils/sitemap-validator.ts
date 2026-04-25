import { APIRequestContext, Browser, expect } from '@playwright/test';

function extractLocUrls(xml: string): string[] {
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
  return matches
    .map((match) => match[1]?.trim())
    .filter((url): url is string => Boolean(url));
}

function normalizeUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl.trim());
    // Treat trailing slash variants as duplicates (except site root).
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.replace(/\/+$/, '');
    }
    // Keep query/hash for strict duplicate detection across sitemap entries.
    return url.toString();
  } catch {
    return rawUrl.trim();
  }
}

function areEquivalentCanonicalUrls(expectedUrl: string, canonicalUrl: string): boolean {
  if (expectedUrl === canonicalUrl) {
    return true;
  }

  try {
    const expected = new URL(expectedUrl);
    const canonical = new URL(canonicalUrl);

    const samePath = expected.pathname === canonical.pathname;
    const sameQuery = expected.search === canonical.search;
    const sameHash = expected.hash === canonical.hash;
    const sameProtocol = expected.protocol === canonical.protocol;
    const samePort = expected.port === canonical.port;

    if (!(samePath && sameQuery && sameHash && sameProtocol && samePort)) {
      return false;
    }

    const equivalentHosts = new Set(['dev.91trucks.com', 'www.91trucks.com']);
    if (equivalentHosts.has(expected.hostname) && equivalentHosts.has(canonical.hostname)) {
      return true;
    }

    return expected.hostname === canonical.hostname;
  } catch {
    return false;
  }
}

function extractCanonicalHref(html: string): string | null {
  const canonicalMatch = html.match(
    /<link[^>]*rel=["'][^"']*canonical[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/i
  );
  return canonicalMatch?.[1]?.trim() ?? null;
}

function hasNoindexDirective(html: string): boolean {
  const robotsMetaMatch = html.match(
    /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/i
  );
  if (!robotsMetaMatch?.[1]) {
    return false;
  }
  return robotsMetaMatch[1].toLowerCase().split(',').map((v) => v.trim()).includes('noindex');
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  if (items.length === 0) {
    return [];
  }

  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (true) {
      const currentIndex = nextIndex;
      nextIndex += 1;
      if (currentIndex >= items.length) {
        return;
      }
      results[currentIndex] = await mapper(items[currentIndex], currentIndex);
    }
  }

  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export async function validateSitemap(
  sitemapUrl: string,
  _browser: Browser,
  request: APIRequestContext
): Promise<void> {
  const sitemapResponse = await request.get(sitemapUrl, {
    timeout: 120_000,
  });

  expect(
    sitemapResponse.ok(),
    `Sitemap request failed for ${sitemapUrl} with status ${sitemapResponse.status()}`
  ).toBeTruthy();

  const sitemapBody = await sitemapResponse.text();
  const urls = extractLocUrls(sitemapBody);

  expect(urls.length, `No <loc> URLs found in sitemap ${sitemapUrl}`).toBeGreaterThan(0);

  const normalizedUrls = urls.map(normalizeUrl);
  const seenUrls = new Set<string>();
  const duplicateUrlsSet = new Set<string>();
  for (const url of normalizedUrls) {
    if (seenUrls.has(url)) {
      duplicateUrlsSet.add(url);
    } else {
      seenUrls.add(url);
    }
  }
  const duplicateUrls = Array.from(duplicateUrlsSet);

  expect(
    duplicateUrls,
    [
      `Sitemap must not contain duplicate URLs: ${sitemapUrl}`,
      `Expected: unique URLs only`,
      `Actual duplicates (${new Set(duplicateUrls).size}):`,
      ...Array.from(new Set(duplicateUrls)).slice(0, 20),
    ].join('\n')
  ).toEqual([]);

  const urlFailures = await mapWithConcurrency(
    normalizedUrls,
    Number(process.env.SITEMAP_VALIDATOR_CONCURRENCY ?? 8),
    async (url): Promise<string[]> => {
      const failedChecks: string[] = [];
    expect(url, `Invalid URL found in ${sitemapUrl}`).toMatch(/^https?:\/\//);

    let pageResponse;
    try {
      pageResponse = await request.get(url, {
        timeout: 120_000,
        failOnStatusCode: false,
      });
    } catch (error) {
      failedChecks.push(
        [
          `URL request failed for sitemap: ${sitemapUrl}`,
          `Expected: 200 response on canonical indexable URL`,
          `Actual: request error (${error instanceof Error ? error.message : String(error)})`,
          `URL: ${url}`,
        ].join(' | ')
      );
      return failedChecks;
    }

    const status = pageResponse.status();

    if (status !== 200) {
      failedChecks.push(
        [
          `URL validation failed for sitemap: ${sitemapUrl}`,
          `Expected: 200 (indexable canonical page)`,
          `Actual: ${status}`,
          `URL: ${url}`,
        ].join(' | ')
      );
      return failedChecks;
    }

    const html = await pageResponse.text();
    const canonicalHref = extractCanonicalHref(html);
    const noindex = hasNoindexDirective(html);

    if (canonicalHref) {
      const normalizedCanonical = normalizeUrl(canonicalHref);
      if (!areEquivalentCanonicalUrls(url, normalizedCanonical)) {
        failedChecks.push(
          [
            `Canonical mismatch for sitemap URL in ${sitemapUrl}`,
            `Expected canonical: ${url}`,
            `Actual canonical: ${normalizedCanonical}`,
            `URL: ${url}`,
          ].join(' | ')
        );
      }
    }

    if (noindex) {
      failedChecks.push(
        [
          `Noindex page found in sitemap: ${sitemapUrl}`,
          `Expected: indexable page (no noindex directive)`,
          `Actual: meta robots contains noindex`,
          `URL: ${url}`,
        ].join(' | ')
      );
    }
      return failedChecks;
    }
  );
  const failedChecks = urlFailures.flat();

  if (failedChecks.length > 0) {
    const failureOutput = [
      `Sitemap validation failed for: ${sitemapUrl}`,
      `Total URLs checked: ${normalizedUrls.length}`,
      `Total failed checks: ${failedChecks.length}`,
      '',
      ...failedChecks.slice(0, 50),
    ].join('\n');

    // Explicit logging for run output, in addition to assertion message.
    // eslint-disable-next-line no-console
    console.error(failureOutput);

    expect(failedChecks, failureOutput).toEqual([]);
  }
}
