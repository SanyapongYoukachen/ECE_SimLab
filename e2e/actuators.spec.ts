import { test, expect } from '@playwright/test';

test.describe('actuators module', () => {
  test('relay: starts de-energized with zero load current, energizes once coil current clears the threshold', async ({
    page,
  }) => {
    await page.goto('/actuators/relay?predict=off');

    await expect(page.getByRole('img', { name: /Relay schematic/ })).toBeVisible();
    await expect(page.getByText('State').locator('..').getByText('De-energized')).toBeVisible();
    await expect(page.getByText('Load current').locator('..').getByText('0.000 A')).toBeVisible();

    const slider = page.getByRole('slider', { name: 'Coil voltage' });
    await slider.focus();
    for (let i = 0; i < 40; i++) await slider.press('ArrowRight');

    await expect(page.getByText('State').locator('..').getByText('Energized')).toBeVisible();
    await expect(page.getByText('Active contact').locator('..').getByText('NO')).toBeVisible();
  });

  test('relay: the circuit symbol and the internal structure switch together', async ({ page }) => {
    await page.goto('/actuators/relay?predict=off');
    await expect(page.getByText('Circuit symbol', { exact: true })).toBeVisible();
    await expect(page.getByText('Inside the relay', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: /COM resting on NC/ })).toHaveCount(2);

    await page.goto('/actuators/relay?predict=off&cv=12');
    await expect(
      page.getByRole('img', { name: /Relay schematic.*COM closed onto NO/ })
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: /Relay internal structure.*closing COM to NO/ })
    ).toBeVisible();
  });

  test('the check-your-understanding prompt appears by default and predict=off hides it', async ({
    page,
  }) => {
    await page.goto('/actuators/relay');
    await expect(page.getByText('Check your understanding')).toBeVisible();

    await page.goto('/actuators/relay?predict=off');
    await expect(page.getByText('Check your understanding')).toHaveCount(0);
  });

  test('practice mode gates the actuators module behind one question, like the other modules', async ({
    page,
  }) => {
    await page.goto('/actuators/relay');
    await page.getByRole('button', { name: 'Predict first: off' }).click();

    const dialog = page.getByRole('dialog', { name: 'Predict before you explore' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('slider')).toHaveCount(0);
  });

  test('the hub links to the relay, and old ?tab= links redirect there', async ({
    page,
    request,
  }) => {
    await page.goto('/actuators');
    await expect(page.getByRole('link', { name: /Relay →/ })).toBeVisible();
    const res = await request.get('/actuators?tab=relay&cv=12', { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()['location']).toMatch(/\/actuators\/relay\?.*cv=12/);
  });
});
