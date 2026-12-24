import { test, expect } from '@playwright/test';

test.describe('landing page', () => {
  test('links to all nine modules', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Convolution', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Fourier transform explorer' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'AC circuits' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'DC circuits' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sensors: from physics to signal' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Electronics', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Circuit simulator' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Actuators' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Electrical machines' })).toBeVisible();
  });

  test('navigates into a module', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Convolution', exact: true }).click();
    await expect(page).toHaveURL(/\/convolution/);
  });

  test('filters and searches the lab library, with a way to clear empty results', async ({
    page,
  }) => {
    await page.goto('/');
    const library = page.getByRole('navigation', { name: 'Explore labs' });
    await expect(library.getByRole('link')).toHaveCount(9);
    await page.getByRole('button', { name: 'Power & machines', exact: true }).click();
    await expect(library.getByRole('link')).toHaveCount(1);
    await page.getByRole('button', { name: 'Signals & systems', exact: true }).click();
    await expect(library.getByRole('link')).toHaveCount(2);
    await expect(library.getByRole('link', { name: 'Convolution', exact: true })).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search labs…' }).fill('Fourier');
    await expect(library.getByRole('link')).toHaveCount(1);
    await page.getByRole('searchbox').fill('not-a-lab');
    await expect(page.getByRole('heading', { name: 'No labs found' })).toBeVisible();
    await page.getByRole('button', { name: 'Show all labs' }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'All labs', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(library.getByRole('link')).toHaveCount(9);
  });

  test('offers a working first experiment and fits the viewport', async ({ page }) => {
    await page.goto('/');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
    await page.getByRole('link', { name: 'Start with the basics' }).click();
    await expect(page).toHaveURL(/\/circuits\/ohms-law/);
    await expect(page.getByRole('slider', { name: 'Source voltage V' })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  });

  test('localizes the library filters and search in Thai', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch language to Thai' }).click();
    await page.getByRole('button', { name: 'วงจรไฟฟ้า', exact: true }).click();
    await page.getByRole('searchbox', { name: 'ค้นหาห้องทดลอง…' }).fill('กระแสตรง');
    await expect(
      page.getByRole('navigation', { name: 'สำรวจห้องทดลอง' }).getByRole('link')
    ).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'วงจรไฟฟ้ากระแสตรง', exact: true })).toBeVisible();
  });
});

test.describe('search engine surface', () => {
  test('robots.txt and sitemap.xml list every module', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: ');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const path of [
      '/convolution',
      '/fourier',
      '/ac/generator',
      '/circuits/ohms-law',
      '/sensors',
      '/simulator',
      '/electronics/pn-junction',
      '/actuators',
      '/actuators/relay',
      '/machines',
      '/machines/transformer',
      '/machines/induction-motor',
      '/machines/dc-machine',
      '/machines/stepper-motor',
      '/machines/synchronous-machine',
    ]) {
      expect(sitemap).toContain(`${path}</loc>`);
    }
  });

  test('module pages carry a canonical URL, structured data and crawlable About text', async ({
    page,
  }) => {
    await page.goto('/simulator');
    await expect(page).toHaveTitle(/Wheatstone Bridge Simulator/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/simulator$/);
    const ld = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}'
    );
    expect(ld['@type']).toContain('LearningResource');
    await expect(
      page.getByRole('heading', { level: 2, name: 'About this simulator' })
    ).toBeVisible();
    await expect(page.getByText('When is a Wheatstone bridge balanced?')).toBeVisible();
  });
});
