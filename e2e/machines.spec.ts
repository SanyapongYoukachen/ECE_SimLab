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
    for (const path of [
      '/machines',
      '/machines/transformer',
      '/machines/induction-motor',
      '/machines/dc-machine',
      '/machines/stepper-motor',
      '/machines/synchronous-machine',
    ]) {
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

test.describe('electrical machines: induction motor chapter', () => {
  const tryIt = async (page: Page, title: string): Promise<void> => {
    await page.locator('.machine-try li', { hasText: title }).getByRole('button').click();
    await expect(page.locator('.machine-try-callout', { hasText: title })).toBeVisible();
  };

  test('opens on the running motor with the worked-example numbers', async ({ page }) => {
    await page.goto('/machines/induction-motor');
    await expect(
      page.getByRole('img', { name: /Cutaway of a 4-pole squirrel-cage induction motor/ })
    ).toBeVisible();
    await expect(tile(page, 'Speed n')).toHaveText('1440 rpm');
    await expect(tile(page, 'Slip s')).toHaveText('4.00 %');
    await expect(tile(page, 'Stator current I1')).toHaveText('21.36 A');
    await expect(tile(page, 'Torque T')).toHaveText('76.5 N·m');
    await expect(page.getByText(/shown 100× slower than real time/)).toBeVisible();
    await expect(page.getByRole('button', { name: /Predict first/ })).toHaveCount(0);
    await expect(page.getByText('Check your understanding')).toHaveCount(0);
  });

  test('every Try this step produces what its text says', async ({ page }) => {
    await page.goto('/machines/induction-motor');

    await tryIt(page, 'Take the load off');
    await expect(tile(page, 'Slip s')).toHaveText('0.00 %');
    await expect(tile(page, 'Torque T')).toHaveText('0.0 N·m');
    await expect(tile(page, 'Stator current I1')).toHaveText('6.09 A');
    await expect(page.getByText(/riding with the field: slip shown 10× slower/)).toBeVisible();

    await tryIt(page, 'Load it up');
    await expect(tile(page, 'Speed n')).toHaveText('1340 rpm');
    await expect(tile(page, 'Slip s')).toHaveText('10.70 %');
    await expect(tile(page, 'Stator current I1')).toHaveText('47.39 A');
    await expect(tile(page, 'Torque T')).toHaveText('150.0 N·m');

    await tryIt(page, 'Double the rotor resistance');
    await expect(tile(page, 'Slip s')).toHaveText('8.00 %');
    await expect(page.getByRole('tab', { name: /Use it/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    const curve = page.getByRole('application', { name: /Torque against speed/ });
    await expect(curve).toHaveAttribute('aria-label', /Breakdown torque 173\.3/);
    await expect(page.locator('.machine-start-row', { hasText: 'Direct on line' })).toContainText(
      '125.6 N·m'
    );

    await tryIt(page, 'Start it star-delta');
    const sd = page.locator('.machine-start-row', { hasText: 'Star-delta' });
    await expect(sd).toHaveClass(/is-active/);
    await expect(sd).toContainText('33.8 A');
    await expect(sd).toContainText('24.8 N·m');
    await expect(sd).toContainText('too weak for the load');
    await expect(page.locator('.machine-start-row', { hasText: 'Direct on line' })).toContainText(
      '101.4 A'
    );

    await tryIt(page, 'Drive the shaft faster than the field');
    await expect(tile(page, 'Speed n')).toHaveText('1560 rpm');
    await expect(tile(page, 'Slip s')).toHaveText('−4.00 %');
    await expect(tile(page, 'Air-gap power')).toHaveText('−14.41 kW');
    await expect(tile(page, 'Reactive power taken in')).toHaveText('7.24 kvar');
    await expect(page.getByRole('img', { name: /Power flow: .*−14\.41 kW across/ })).toBeVisible();
  });

  test('a load past the breakdown torque stalls the motor', async ({ page }) => {
    await page.goto('/machines/induction-motor?tl=180');
    await expect(tile(page, 'Speed n')).toHaveText('0 rpm');
    await expect(tile(page, 'Stator current I1')).toHaveText('101.4 A');
    await expect(page.getByText(/more torque than the motor's breakdown maximum/)).toBeVisible();
  });

  test('the field builder switches phases, and state lives in the URL', async ({ page }) => {
    await page.goto('/machines/induction-motor?step=why');
    await expect(page.getByRole('img', { name: /Phases on: A, B, C/ })).toBeVisible();
    await page.getByRole('button', { name: 'Phase B: on' }).click();
    await expect(page.getByRole('button', { name: 'Phase B: off' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    await expect(page).toHaveURL(/ph=ac/);
    await expect(page.getByText(/With one or two phases/)).toBeVisible();

    await page.goto('/machines/induction-motor?p=5&r2=9&tl=100&f=60');
    await expect(page.getByRole('radio', { name: '4 poles' })).toBeChecked();
    await expect(page.getByRole('slider', { name: "Rotor resistance R2'" })).toHaveValue('0.4');
    await expect(page.getByRole('slider', { name: 'Load torque (< 0: shaft driven)' })).toHaveValue(
      '100'
    );
    await expect(page.getByText(/Above 50 Hz the drive cannot raise the voltage/)).toBeVisible();
  });

  test('the load line moves with the keyboard, and parts link across views', async ({ page }) => {
    await page.goto('/machines/induction-motor');
    const part = page.getByRole('button', { name: /Rotor cage bars/ });
    await part.hover();
    await expect(part).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('tab', { name: /Model it/ }).click();
    await expect(page.getByRole('img', { name: /Per-phase equivalent circuit/ })).toBeVisible();
    await page.getByRole('tab', { name: /Use it/ }).click();
    const curve = page.getByRole('application', { name: /Torque against speed/ });
    await curve.focus();
    await page.keyboard.press('ArrowUp');
    await expect(page).toHaveURL(/tl=81\.5/);
    await expect(page).toHaveURL(/step=use/);
  });

  test('reads in Thai, with the English term at first use', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('signals-lab:lang', 'th'));
    await page.goto('/machines/induction-motor');
    await expect(page.getByText('แกนสเตเตอร์ (stator core)')).toBeVisible();
    await expect(tile(page, 'สลิป s')).toHaveText('4.00 %');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  });
});

const tryIt = async (page: Page, title: string): Promise<void> => {
  await page.locator('.machine-try li', { hasText: title }).getByRole('button').click();
  await expect(page.locator('.machine-try-callout', { hasText: title })).toBeVisible();
};

test.describe('electrical machines: DC machine chapter', () => {
  test('opens on the shunt motor with the worked-example numbers', async ({ page }) => {
    await page.goto('/machines/dc-machine');
    await expect(page.getByRole('img', { name: /DC machine, shunt field/ })).toBeVisible();
    await expect(tile(page, 'Speed')).toHaveText('1000 rpm');
    await expect(tile(page, 'Armature current Ia')).toHaveText('48.0 A');
    await expect(tile(page, 'Back EMF Ea')).toHaveText('196.0 V');
    await expect(page.getByText(/shown 20× slower than real time/)).toBeVisible();
  });

  test('every Try this step produces what its text says', async ({ page }) => {
    await page.goto('/machines/dc-machine');

    await tryIt(page, 'Load the shunt motor');
    await expect(tile(page, 'Armature current Ia')).toHaveText('80.7 A');
    await expect(tile(page, 'Speed')).toHaveText('917 rpm');
    await expect(tile(page, 'Back EMF Ea')).toHaveText('179.7 V');

    await tryIt(page, 'Make it a generator');
    await expect(tile(page, 'Speed')).toHaveText('1255 rpm');
    await expect(tile(page, 'Armature current Ia')).toHaveText('−52.0 A');
    await expect(tile(page, 'Generated EMF Ea')).toHaveText('246.0 V');
    await expect(page.getByText('Ia = IL + If: 52.0 A = 50.0 A + 2.0 A')).toBeVisible();

    await tryIt(page, 'Weaken the field');
    await expect(tile(page, 'Speed')).toHaveText('1408 rpm');
    await expect(tile(page, 'Armature current Ia')).toHaveText('72.0 A');

    await tryIt(page, 'Unload a series motor');
    await expect(tile(page, 'Speed')).toHaveText('4196 rpm');
    await expect(tile(page, 'Armature current Ia')).toHaveText('12.4 A');
    await expect(page.locator('.machine-warn', { hasText: /series motor/ })).toBeVisible();

    await tryIt(page, 'Switch it on without a starter');
    await expect(tile(page, 'Ia at switch-on')).toHaveText('440 A');
    const starter = page.getByRole('slider', { name: 'Starter resistance' });
    await starter.fill('1.8');
    await expect(tile(page, 'Ia at switch-on')).toHaveText('96 A');
  });

  test('the mode switch reverses the armature current, and breaking the field is dangerous', async ({
    page,
  }) => {
    await page.goto('/machines/dc-machine?step=model');
    await page.getByRole('radio', { name: 'Generator' }).click();
    await expect(tile(page, 'Armature current Ia')).toHaveText(/^−/);
    await expect(page).toHaveURL(/tl=-/);
    await page.getByRole('radio', { name: 'Motor' }).click();
    await page.getByRole('button', { name: 'Break the field circuit' }).click();
    await expect(page.locator('.machine-warn').first()).toBeVisible();
    await expect(page).toHaveURL(/field=open/);
  });

  test('the commutator builder turns from the keyboard and switches to slip rings', async ({
    page,
  }) => {
    await page.goto('/machines/dc-machine?step=why');
    const coil = page.getByRole('slider', { name: /coil between two poles/ });
    await coil.focus();
    await coil.press('ArrowRight');
    await expect(coil).toHaveAttribute('aria-valuenow', /\d/);
    await page.getByRole('radio', { name: 'Slip rings' }).click();
    await expect(page.getByText(/torque reverses every half turn/)).toBeVisible();
  });

  test('reads in Thai, with the English term at first use', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('signals-lab:lang', 'th'));
    await page.goto('/machines/dc-machine');
    await expect(page.getByText(/คอมมิวเทเตอร์ \(commutator\)/).first()).toBeVisible();
    await expect(tile(page, 'ความเร็ว')).toHaveText('1000 rpm');
  });
});

test.describe('electrical machines: stepping motor chapter', () => {
  test('opens on a 20-step motor with its step angle', async ({ page }) => {
    await page.goto('/machines/stepper-motor');
    await expect(
      page.getByRole('img', { name: /Two-phase stepping motor with 20 steps/ })
    ).toBeVisible();
    await expect(tile(page, 'Step angle')).toHaveText('18.0°');
    await expect(tile(page, 'Pull-out torque')).toHaveText('59.9 mN·m');
  });

  test('every Try this step produces what its text says', async ({ page }) => {
    await page.goto('/machines/stepper-motor');

    await tryIt(page, 'Watch one step');
    await expect(tile(page, 'Step angle')).toHaveText('18.0°');
    await expect(tile(page, 'Speed')).toHaveText('3.0 rpm');
    await expect(page.getByText('real time', { exact: true })).toBeVisible();

    await tryIt(page, 'Switch to half step');
    await expect(tile(page, 'Step angle')).toHaveText('9.0°');

    await tryIt(page, 'Put a load on it');
    await expect(tile(page, 'Lag behind the field')).toHaveText('6.0°');

    await tryIt(page, 'Step too fast');
    await expect(tile(page, 'Pull-out torque')).toHaveText('22.1 mN·m');
    await expect(tile(page, 'Lag behind the field')).toHaveText('slipping');
    await page.goto('/machines/stepper-motor?step=use&rate=600&load=0.03');
    await expect(tile(page, 'Lag behind the field')).not.toHaveText('slipping');

    await page.goto('/machines/stepper-motor');
    await tryIt(page, 'Try wave drive under load');
    await expect(tile(page, 'Pull-out torque')).toHaveText('26.8 mN·m');
    await expect(tile(page, 'Lag behind the field')).toHaveText('slipping');
    await page.getByRole('radio', { name: 'Full step' }).click();
    await expect(tile(page, 'Pull-out torque')).toHaveText('48.1 mN·m');
    await expect(tile(page, 'Lag behind the field')).not.toHaveText('slipping');
  });

  test('the pull-out point moves with the keyboard, and old step=half links still work', async ({
    page,
  }) => {
    await page.goto('/machines/stepper-motor?step=use&rate=100');
    const curve = page.getByRole('application', { name: /Pull-out torque against step rate/ });
    await curve.focus();
    await curve.press('ArrowRight');
    await expect(page).toHaveURL(/rate=130/);
    await page.goto('/machines/stepper-motor?step=half');
    await expect(tile(page, 'Step angle')).toHaveText('9.0°');
  });

  test('reads in Thai, with the English term at first use', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('signals-lab:lang', 'th'));
    await page.goto('/machines/stepper-motor');
    await expect(page.getByText(/สเต็ปปิ้งมอเตอร์ \(stepping motor\)/).first()).toBeVisible();
    await expect(tile(page, 'มุมสเต็ป')).toHaveText('18.0°');
  });
});

test.describe('electrical machines: synchronous machine chapter', () => {
  test('opens on a generator at rated current, 0.8 power factor lagging', async ({ page }) => {
    await page.goto('/machines/synchronous-machine');
    await expect(
      page.getByRole('img', { name: /synchronous machine with a round rotor, turning at 3000 rpm/ })
    ).toBeVisible();
    await expect(tile(page, 'Load angle δ')).toHaveText('29.2°');
    await expect(tile(page, 'Armature current I')).toHaveText('1.00 pu');
    await expect(tile(page, 'Power factor')).toHaveText('0.80 lagging');
    await expect(tile(page, 'Reactive power Q')).toHaveText('+0.60 pu');
    await expect(page.getByText(/shown 100× slower than real time/)).toBeVisible();
    await expect(page.getByRole('link', { name: /generator lab/ })).toHaveAttribute(
      'href',
      '/ac/generator'
    );
    await expect(page.getByRole('link', { name: 'three-phase voltages' })).toHaveAttribute(
      'href',
      '/ac/three-phase'
    );
  });

  test('every Try this step produces what its text says', async ({ page }) => {
    await page.goto('/machines/synchronous-machine');

    await tryIt(page, 'Open the turbine');
    await expect(tile(page, 'Load angle δ')).toHaveText('53.1°');
    await expect(page.getByRole('img', { name: /turning at 3000 rpm/ })).toBeVisible();
    await expect(page.getByText(/Now: E = 1.50 pu, δ = 53.1°, so P = .* = 1.00 pu/)).toBeVisible();

    await tryIt(page, 'Push past the peak');
    await expect(tile(page, 'Load angle δ')).toHaveText('slipping');
    await expect(tile(page, 'Most it can carry')).toHaveText('1.25 pu');
    await expect(page.locator('.machine-warn', { hasText: /Out of step/ })).toBeVisible();
    await page.getByRole('slider', { name: /Field current/ }).fill('1.7');
    await expect(tile(page, 'Load angle δ')).toHaveText('66.6°');

    await tryIt(page, 'Strong field: over-excited');
    await expect(tile(page, 'Load angle δ')).toHaveText('29.2°');
    await expect(tile(page, 'Armature current I')).toHaveText('1.00 pu');
    await expect(tile(page, 'Power factor')).toHaveText('0.80 lagging');
    await expect(tile(page, 'Reactive power Q')).toHaveText('+0.60 pu');
    await expect(page.getByRole('application', { name: /Phasor diagram/ })).toBeVisible();

    await tryIt(page, 'Weak field: under-excited');
    await expect(tile(page, 'Armature current I')).toHaveText('1.00 pu');
    await expect(tile(page, 'Power factor')).toHaveText('0.80 leading');
    await expect(tile(page, 'Reactive power Q')).toHaveText('−0.60 pu');
    await expect(tile(page, 'Load angle δ')).toHaveText('73.7°');
    await expect(page.locator('.machine-warn', { hasText: /Close to the edge/ })).toBeVisible();
    await expect(page.locator('.machine-states li[data-current="true"]')).toContainText(
      'Under-excited'
    );

    await tryIt(page, 'Put it on the grid');
    await expect(page.locator('.machine-checks li[data-ok="true"]')).toHaveCount(3);
    await expect(page.getByRole('slider', { name: /Machine frequency/ })).toHaveValue('50.05');
  });

  test('the breaker trips when closed out of step, and closes cleanly when the lamps are dark', async ({
    page,
  }) => {
    // Reduced motion holds the phase still, so it can be set exactly with the buttons.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/machines/synchronous-machine?step=use');
    await expect(page.locator('.machine-checks li[data-ok="false"]')).toHaveCount(3);
    await page.getByRole('button', { name: 'Close breaker' }).click();
    const status = page.getByRole('status').filter({ hasText: /Tripped!/ });
    await expect(status).toBeVisible();
    await expect(status).toContainText('Wrong phase sequence');
    await expect(status).toContainText('Voltage mismatch');
    await expect(status).toContainText('Frequency too far off');
    await page.getByRole('button', { name: 'Open the breaker and try again' }).click();

    await page.getByRole('radio', { name: 'A-B-C' }).click();
    await page.getByRole('slider', { name: /Machine voltage/ }).fill('220');
    await page.getByRole('slider', { name: /Machine frequency/ }).fill('50.05');
    await expect(page.locator('.machine-checks li[data-ok="true"]')).toHaveCount(3);
    // The still phase starts 150° ahead: retard it to 0°.
    for (let k = 0; k < 15; k++) await page.getByRole('button', { name: 'Retard 10°' }).click();
    await page.getByRole('button', { name: 'Close breaker' }).click();
    await expect(page.getByRole('status').filter({ hasText: /Closed in step/ })).toContainText(
      '0.00 pu'
    );
    await expect(page).toHaveURL(/gv=220/);
    await expect(page).toHaveURL(/seq=abc/);
  });

  test('the curves and the phasor move with the keyboard, and parts link across views', async ({
    page,
  }) => {
    await page.goto('/machines/synchronous-machine?step=why');
    const curve = page.getByRole('application', { name: /Power against load angle/ });
    await curve.focus();
    await curve.press('ArrowRight');
    await expect(page).toHaveURL(/p=0\.85/);
    await expect(tile(page, 'Load angle δ')).toHaveText('31.2°');

    await page.goto('/machines/synchronous-machine?step=model');
    const phasor = page.getByRole('application', { name: /Phasor diagram/ });
    await phasor.focus();
    await phasor.press('ArrowUp');
    await expect(page).toHaveURL(/e=1\.99/);
    await expect(tile(page, 'Reactive power Q')).toHaveText('+0.61 pu');

    await page.goto('/machines/synchronous-machine?step=use');
    const v = page.getByRole('application', { name: /V-curves/ });
    await v.focus();
    await v.press('ArrowLeft');
    await expect(page).toHaveURL(/e=1\.95/);

    await page.goto('/machines/synchronous-machine?rotor=salient');
    await expect(
      page.getByRole('img', { name: /salient poles, turning at 1500 rpm/ })
    ).toBeVisible();
    await expect(tile(page, 'Load angle δ')).toHaveText('23.3°');
  });

  test('reads in Thai, with the English term at first use', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('signals-lab:lang', 'th'));
    await page.goto('/machines/synchronous-machine');
    await expect(page.getByText(/สลิปริง \(slip rings\)/).first()).toBeVisible();
    await expect(tile(page, 'มุมโหลด δ')).toHaveText('29.2°');
    await expect(tile(page, 'ตัวประกอบกำลัง')).toHaveText('0.80 ล้าหลัง');
  });
});
