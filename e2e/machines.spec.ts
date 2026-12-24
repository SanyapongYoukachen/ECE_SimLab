import { test, expect, type Page } from '@playwright/test';

/** A key-number tile's value, found by its label. */
const tile = (page: Page, label: string) =>
  page.locator('.machine-number', { hasText: label }).locator('strong');

test.describe('electrical machines: transformer chapter', () => {
  test('opens on the machine with its four key numbers from the worked example', async ({
    page,
  }) => {
    await page.goto('/machines/transformer');
    await expect(
      page.getByRole('img', { name: /Cutaway of a core-type transformer/ })
    ).toBeVisible();
    await expect(tile(page, 'Secondary voltage V2')).toHaveText('210.6 V');
    await expect(tile(page, 'Peak flux density B')).toHaveText('1.50 T');
    await expect(tile(page, 'Efficiency η')).toHaveText('96.62 %');
    await expect(tile(page, 'Regulation')).toHaveText('+4.27 %');
    await expect(page.getByText(/shown 100× slower than real time/)).toBeVisible();
  });

  test('teaches without a quiz: no practice tools, no check-your-understanding tab', async ({
    page,
  }) => {
    for (const path of ['/machines', '/machines/transformer']) {
      await page.goto(path);
      await expect(page.getByRole('button', { name: /Predict first/ })).toHaveCount(0);
      await expect(page.getByText('Check your understanding')).toHaveCount(0);
    }
  });

  test('every Try this step produces what its text says', async ({ page }) => {
    await page.goto('/machines/transformer');
    const tryIt = async (title: string): Promise<void> => {
      await page.locator('.machine-try li', { hasText: title }).getByRole('button').click();
      // The explanation appears beside the machine while it changes.
      await expect(page.locator('.machine-try-callout', { hasText: title })).toBeVisible();
    };

    await tryIt('Connect the primary to DC');
    await expect(tile(page, 'Secondary voltage V2')).toHaveText('0 V');
    await expect(tile(page, 'Supply current')).toHaveText('505 A');
    await expect(page.getByRole('tab', { name: /Why it works/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await tryIt('Halve the primary turns');
    await expect(page.getByRole('slider', { name: 'Primary turns N1' })).toHaveValue('250');
    await expect(tile(page, 'Peak flux density B')).toHaveText('3.00 T');
    await expect(tile(page, 'Secondary voltage V2')).toHaveText('440.0 V');
    await expect(page.getByText(/The core is saturating/)).toBeVisible();

    await tryIt('Run the open-circuit test');
    await expect(tile(page, 'Voltmeter')).toHaveText('220 V');
    await expect(tile(page, 'Ammeter')).toHaveText('1.50 A');
    await expect(tile(page, 'Wattmeter')).toHaveText('100 W');
    await expect(tile(page, 'Copper loss (ignored)')).toHaveText('0.10 W');

    await tryIt('Run the short-circuit test');
    await expect(tile(page, 'Voltmeter')).toHaveText('110 V');
    await expect(tile(page, 'Ammeter')).toHaveText('4.55 A');
    await expect(tile(page, 'Wattmeter')).toHaveText('180 W');
    await expect(tile(page, 'Core loss (ignored)')).toHaveText('0.25 W');

    await tryIt('Switch the load to leading');
    await expect(tile(page, 'Regulation')).toHaveText('−1.24 %');
    const v2 = parseFloat((await tile(page, 'Secondary voltage V2').textContent()) ?? '0');
    expect(v2).toBeGreaterThan(220);
    await expect(page.getByRole('tab', { name: /Use it/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  test('the test bench and turns live in the URL, and bad values fall back', async ({ page }) => {
    await page.goto('/machines/transformer?bench=sc');
    await expect(tile(page, 'Wattmeter')).toHaveText('180 W');
    await page.goto('/machines/transformer?n1=abc&bench=nope&n2=60&pf=7');
    await expect(page.getByRole('slider', { name: 'Primary turns N1' })).toHaveValue('500');
    await expect(page.getByRole('slider', { name: 'Secondary turns N2' })).toHaveValue('60');
    await expect(page.getByRole('slider', { name: 'Load power factor' })).toHaveValue('0.8');
    await page.getByRole('slider', { name: 'Secondary turns N2' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/n2=61/);
  });

  test('dragging the primary winding up winds more turns', async ({ page }) => {
    await page.goto('/machines/transformer');
    const canvas = page.getByRole('img', { name: /Cutaway of a core-type transformer/ });
    const box = (await canvas.boundingBox())!;
    // The same geometry the scene uses for its primary coil.
    const narrow = box.width < 560;
    const coreH = box.height - (narrow ? 46 : 58) - (narrow ? 46 : 54) - (narrow ? 7 : 11);
    const coreW = Math.min(box.width * (narrow ? 0.5 : 0.44), coreH * 1.3, 380);
    const limb = Math.round(coreW * 0.17);
    const x = box.x + box.width / 2 - coreW / 2 + limb / 2;
    const y = box.y + (narrow ? 46 : 58) + (narrow ? 7 : 11) + coreH / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - 25, { steps: 5 });
    await page.mouse.up();
    const n1 = Number(await page.getByRole('slider', { name: 'Primary turns N1' }).inputValue());
    expect(n1).toBeGreaterThan(500);
  });

  test('the learning path walks See it → Use it, and parts link to the drawing', async ({
    page,
  }) => {
    await page.goto('/machines/transformer');
    const part = page.getByRole('button', { name: /Primary winding/ });
    await part.hover();
    await expect(part).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: /Next: Why it works/ }).click();
    await expect(
      page.getByRole('heading', { name: /Why it works: a changing flux/ })
    ).toBeVisible();
    await expect(page.getByRole('img', { name: /Two cycles of the supply voltage/ })).toBeVisible();
    await page.getByRole('tab', { name: /Model it/ }).click();
    await expect(page.getByRole('img', { name: /Approximate equivalent circuit/ })).toBeVisible();
    await page.getByRole('tab', { name: /Use it/ }).click();
    const eta = page.getByRole('application', { name: /Efficiency against load/ });
    await eta.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/load=95/);
    await expect(page).toHaveURL(/step=use/);
  });

  test('reads in Thai, with the English term at first use', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('signals-lab:lang', 'th'));
    await page.goto('/machines/transformer');
    await expect(page.getByText('แกนเหล็กแผ่นบาง (laminated core)')).toBeVisible();
    await expect(page.getByRole('tab', { name: /ดูของจริง/ })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  });
});
