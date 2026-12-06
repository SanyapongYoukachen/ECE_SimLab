import { test, expect } from '@playwright/test';
import { SEO, SITE_NAME, SITE_URL, VERIFY_SEO } from '../src/lib/seo';
import { allTopics, topicPath } from '../src/lib/topics';

const pages = [
  ...Object.values(SEO),
  ...allTopics().map((topic) => ({ ...topic.seo, path: topicPath(topic) })),
];

// Check the HTML a crawler receives, without relying on client-side updates.
test.use({ javaScriptEnabled: false });

for (const entry of [...pages, VERIFY_SEO]) {
  test(`${entry.path}: crawlable metadata and a working social preview`, async ({
    page,
    request,
  }) => {
    const response = await page.goto(`${entry.path}?utm_source=seo-check`);
    expect(response?.status()).toBe(200);
    const title = entry.path === '/' ? entry.title : `${entry.title} | ${SITE_NAME}`;
    const canonical = `${SITE_URL}${entry.path === '/' ? '' : entry.path}`;
    await expect(page).toHaveTitle(title);
    await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
      'content',
      entry.description
    );
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute(
      'content',
      canonical
    );
    await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('head meta[property="og:description"]')).toHaveAttribute(
      'content',
      entry.description
    );
    await expect(page.locator('head meta[name="twitter:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image'
    );
    const expectedImagePath = `${entry.path === '/' ? '' : entry.path}/opengraph-image`;
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      const imageUrl = new URL((await page.locator(selector).first().getAttribute('content'))!);
      expect(imageUrl.origin).toBe(new URL(SITE_URL).origin);
      expect(imageUrl.pathname).toBe(expectedImagePath);
    }
    const image = await request.get(expectedImagePath);
    expect(image.ok()).toBe(true);
    expect(image.headers()['content-type']).toContain('image/png');
    const png = await image.body();
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    if (entry.path === '/verify') {
      expect(robots).toContain('noindex');
    } else {
      expect(robots).not.toContain('noindex');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) expect(JSON.parse(block)).toBeTruthy();
    }
  });
}

test('search copy is unique and sitemap contains exactly the public learning pages', async ({
  request,
}) => {
  expect(new Set(pages.map((entry) => entry.title)).size).toBe(pages.length);
  expect(new Set(pages.map((entry) => entry.description)).size).toBe(pages.length);
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(locations.sort()).toEqual(
    pages.map((entry) => `${SITE_URL}${entry.path === '/' ? '' : entry.path}`).sort()
  );
  expect(xml).not.toContain('/verify');
  expect(xml).not.toContain('<lastmod>');
});

test('module directories list real lessons; simulations describe learning resources', async ({
  page,
}) => {
  await page.goto('/circuits');
  const hub = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent())!
  );
  expect(hub['@type']).toContain('CollectionPage');
  expect(hub['@type']).not.toContain('WebApplication');
  const links = await page
    .getByRole('navigation', { name: 'Topics' })
    .getByRole('link')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(
    hub.mainEntity.itemListElement.map((item: { url: string }) => new URL(item.url).pathname)
  ).toEqual(links);
  await page.goto('/simulator');
  const lab = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent())!
  );
  expect(lab['@type']).toContain('LearningResource');
  expect(lab['@type']).toContain('WebApplication');
  expect(lab.isAccessibleForFree).toBe(true);
  expect(lab.inLanguage).toEqual(['en', 'th']);
});
