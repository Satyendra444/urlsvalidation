# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sitemaps/compare/sitemap-buses-compare.spec.ts >> Sitemap Validation: sitemap-buses-compare >> Validate URLs in sitemap-buses-compare
- Location: tests/sitemaps/compare/sitemap-buses-compare.spec.ts:5:7

# Error details

```
Error: Sitemap must not contain duplicate URLs: https://dev.91trucks.com/sitemap/similar-model-sitemap/sitemap-buses-compare.xml
Expected: unique URLs only
Actual duplicates (12):
https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-force-urbania
https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-tata-starbus
https://dev.91trucks.com/hi/compare-buses/tata-winger-staff-vs-volvo-volvo-b8r
https://dev.91trucks.com/hi/compare-buses/force-urbania-vs-tata-winger-staff
https://dev.91trucks.com/hi/compare-buses/mahindra-supro-van-vs-tata-magic
https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-tata-winger-12d
https://dev.91trucks.com/compare-buses/force-traveller-26-vs-force-urbania
https://dev.91trucks.com/compare-buses/force-traveller-26-vs-tata-starbus
https://dev.91trucks.com/compare-buses/tata-winger-staff-vs-volvo-volvo-b8r
https://dev.91trucks.com/compare-buses/force-urbania-vs-tata-winger-staff
https://dev.91trucks.com/compare-buses/mahindra-supro-van-vs-tata-magic
https://dev.91trucks.com/compare-buses/force-traveller-26-vs-tata-winger-12d

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 14

- Array []
+ Array [
+   "https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-force-urbania",
+   "https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-tata-starbus",
+   "https://dev.91trucks.com/hi/compare-buses/tata-winger-staff-vs-volvo-volvo-b8r",
+   "https://dev.91trucks.com/hi/compare-buses/force-urbania-vs-tata-winger-staff",
+   "https://dev.91trucks.com/hi/compare-buses/mahindra-supro-van-vs-tata-magic",
+   "https://dev.91trucks.com/hi/compare-buses/force-traveller-26-vs-tata-winger-12d",
+   "https://dev.91trucks.com/compare-buses/force-traveller-26-vs-force-urbania",
+   "https://dev.91trucks.com/compare-buses/force-traveller-26-vs-tata-starbus",
+   "https://dev.91trucks.com/compare-buses/tata-winger-staff-vs-volvo-volvo-b8r",
+   "https://dev.91trucks.com/compare-buses/force-urbania-vs-tata-winger-staff",
+   "https://dev.91trucks.com/compare-buses/mahindra-supro-van-vs-tata-magic",
+   "https://dev.91trucks.com/compare-buses/force-traveller-26-vs-tata-winger-12d",
+ ]
```

# Test source

```ts
  38  | 
  39  |     if (!(samePath && sameQuery && sameHash && sameProtocol && samePort)) {
  40  |       return false;
  41  |     }
  42  | 
  43  |     const equivalentHosts = new Set(['dev.91trucks.com', 'www.91trucks.com']);
  44  |     if (equivalentHosts.has(expected.hostname) && equivalentHosts.has(canonical.hostname)) {
  45  |       return true;
  46  |     }
  47  | 
  48  |     return expected.hostname === canonical.hostname;
  49  |   } catch {
  50  |     return false;
  51  |   }
  52  | }
  53  | 
  54  | function extractCanonicalHref(html: string): string | null {
  55  |   const canonicalMatch = html.match(
  56  |     /<link[^>]*rel=["'][^"']*canonical[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/i
  57  |   );
  58  |   return canonicalMatch?.[1]?.trim() ?? null;
  59  | }
  60  | 
  61  | function hasNoindexDirective(html: string): boolean {
  62  |   const robotsMetaMatch = html.match(
  63  |     /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/i
  64  |   );
  65  |   if (!robotsMetaMatch?.[1]) {
  66  |     return false;
  67  |   }
  68  |   return robotsMetaMatch[1].toLowerCase().split(',').map((v) => v.trim()).includes('noindex');
  69  | }
  70  | 
  71  | async function mapWithConcurrency<T, R>(
  72  |   items: T[],
  73  |   concurrency: number,
  74  |   mapper: (item: T, index: number) => Promise<R>
  75  | ): Promise<R[]> {
  76  |   if (items.length === 0) {
  77  |     return [];
  78  |   }
  79  | 
  80  |   const results: R[] = new Array(items.length);
  81  |   let nextIndex = 0;
  82  | 
  83  |   async function worker(): Promise<void> {
  84  |     while (true) {
  85  |       const currentIndex = nextIndex;
  86  |       nextIndex += 1;
  87  |       if (currentIndex >= items.length) {
  88  |         return;
  89  |       }
  90  |       results[currentIndex] = await mapper(items[currentIndex], currentIndex);
  91  |     }
  92  |   }
  93  | 
  94  |   const workerCount = Math.min(concurrency, items.length);
  95  |   await Promise.all(Array.from({ length: workerCount }, () => worker()));
  96  |   return results;
  97  | }
  98  | 
  99  | export async function validateSitemap(
  100 |   sitemapUrl: string,
  101 |   _browser: Browser,
  102 |   request: APIRequestContext
  103 | ): Promise<void> {
  104 |   const sitemapResponse = await request.get(sitemapUrl, {
  105 |     timeout: 120_000,
  106 |   });
  107 | 
  108 |   expect(
  109 |     sitemapResponse.ok(),
  110 |     `Sitemap request failed for ${sitemapUrl} with status ${sitemapResponse.status()}`
  111 |   ).toBeTruthy();
  112 | 
  113 |   const sitemapBody = await sitemapResponse.text();
  114 |   const urls = extractLocUrls(sitemapBody);
  115 | 
  116 |   expect(urls.length, `No <loc> URLs found in sitemap ${sitemapUrl}`).toBeGreaterThan(0);
  117 | 
  118 |   const normalizedUrls = urls.map(normalizeUrl);
  119 |   const seenUrls = new Set<string>();
  120 |   const duplicateUrlsSet = new Set<string>();
  121 |   for (const url of normalizedUrls) {
  122 |     if (seenUrls.has(url)) {
  123 |       duplicateUrlsSet.add(url);
  124 |     } else {
  125 |       seenUrls.add(url);
  126 |     }
  127 |   }
  128 |   const duplicateUrls = Array.from(duplicateUrlsSet);
  129 | 
  130 |   expect(
  131 |     duplicateUrls,
  132 |     [
  133 |       `Sitemap must not contain duplicate URLs: ${sitemapUrl}`,
  134 |       `Expected: unique URLs only`,
  135 |       `Actual duplicates (${new Set(duplicateUrls).size}):`,
  136 |       ...Array.from(new Set(duplicateUrls)).slice(0, 20),
  137 |     ].join('\n')
> 138 |   ).toEqual([]);
      |     ^ Error: Sitemap must not contain duplicate URLs: https://dev.91trucks.com/sitemap/similar-model-sitemap/sitemap-buses-compare.xml
  139 | 
  140 |   const urlFailures = await mapWithConcurrency(
  141 |     normalizedUrls,
  142 |     Number(process.env.SITEMAP_VALIDATOR_CONCURRENCY ?? 8),
  143 |     async (url): Promise<string[]> => {
  144 |       const failedChecks: string[] = [];
  145 |     expect(url, `Invalid URL found in ${sitemapUrl}`).toMatch(/^https?:\/\//);
  146 | 
  147 |     let pageResponse;
  148 |     try {
  149 |       pageResponse = await request.get(url, {
  150 |         timeout: 120_000,
  151 |         failOnStatusCode: false,
  152 |       });
  153 |     } catch (error) {
  154 |       failedChecks.push(
  155 |         [
  156 |           `URL request failed for sitemap: ${sitemapUrl}`,
  157 |           `Expected: 200 response on canonical indexable URL`,
  158 |           `Actual: request error (${error instanceof Error ? error.message : String(error)})`,
  159 |           `URL: ${url}`,
  160 |         ].join(' | ')
  161 |       );
  162 |       return failedChecks;
  163 |     }
  164 | 
  165 |     const status = pageResponse.status();
  166 | 
  167 |     if (status !== 200) {
  168 |       failedChecks.push(
  169 |         [
  170 |           `URL validation failed for sitemap: ${sitemapUrl}`,
  171 |           `Expected: 200 (indexable canonical page)`,
  172 |           `Actual: ${status}`,
  173 |           `URL: ${url}`,
  174 |         ].join(' | ')
  175 |       );
  176 |       return failedChecks;
  177 |     }
  178 | 
  179 |     const html = await pageResponse.text();
  180 |     const canonicalHref = extractCanonicalHref(html);
  181 |     const noindex = hasNoindexDirective(html);
  182 | 
  183 |     if (canonicalHref) {
  184 |       const normalizedCanonical = normalizeUrl(canonicalHref);
  185 |       if (!areEquivalentCanonicalUrls(url, normalizedCanonical)) {
  186 |         failedChecks.push(
  187 |           [
  188 |             `Canonical mismatch for sitemap URL in ${sitemapUrl}`,
  189 |             `Expected canonical: ${url}`,
  190 |             `Actual canonical: ${normalizedCanonical}`,
  191 |             `URL: ${url}`,
  192 |           ].join(' | ')
  193 |         );
  194 |       }
  195 |     }
  196 | 
  197 |     if (noindex) {
  198 |       failedChecks.push(
  199 |         [
  200 |           `Noindex page found in sitemap: ${sitemapUrl}`,
  201 |           `Expected: indexable page (no noindex directive)`,
  202 |           `Actual: meta robots contains noindex`,
  203 |           `URL: ${url}`,
  204 |         ].join(' | ')
  205 |       );
  206 |     }
  207 |       return failedChecks;
  208 |     }
  209 |   );
  210 |   const failedChecks = urlFailures.flat();
  211 | 
  212 |   if (failedChecks.length > 0) {
  213 |     const failureOutput = [
  214 |       `Sitemap validation failed for: ${sitemapUrl}`,
  215 |       `Total URLs checked: ${normalizedUrls.length}`,
  216 |       `Total failed checks: ${failedChecks.length}`,
  217 |       '',
  218 |       ...failedChecks.slice(0, 50),
  219 |     ].join('\n');
  220 | 
  221 |     // Explicit logging for run output, in addition to assertion message.
  222 |     // eslint-disable-next-line no-console
  223 |     console.error(failureOutput);
  224 | 
  225 |     expect(failedChecks, failureOutput).toEqual([]);
  226 |   }
  227 | }
  228 | 
```