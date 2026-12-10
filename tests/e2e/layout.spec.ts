import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Opens the home page and gets past the preloader. */
async function openHome(page: Page, { cookies = true } = {}) {
  if (cookies) {
    await page.addInitScript(() => localStorage.setItem('hothur:cookie-consent', 'essential'));
  }
  await page.goto('/');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
}

/** No serious or critical accessibility violations. */
async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
  expect(bad).toEqual([]);
}

const header = (page: Page) => page.locator('header');
const settle = (page: Page) => page.waitForTimeout(900); // menus and reveals finish

test.describe('header', () => {
  test('transparent over the hero, solid on scroll, hides down and returns up', async ({
    page,
  }) => {
    await openHome(page);
    await expect(header(page)).toHaveAttribute('data-state', 'transparent');
    expect((await header(page).boundingBox())?.height).toBe(88);

    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 120);
    await expect(header(page)).toHaveAttribute('data-state', 'solid');
    await page.mouse.wheel(0, 700);
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    await expect(header(page)).not.toBeInViewport();

    await page.mouse.wheel(0, -150);
    await expect(header(page)).not.toHaveAttribute('data-hidden');
    await expect(header(page)).toBeInViewport();

    // Back to top, with the focus inside the footer.
    await page.getByRole('button', { name: 'Back to top' }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(header(page)).toHaveAttribute('data-state', 'transparent');
  });

  test('stays visible while keyboard focus is inside', async ({ page }) => {
    await openHome(page);
    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 900);
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    // Backwards from <main> lands in the header.
    await page.getByRole('main').focus({ timeout: 2_000 });
    await page.keyboard.press('Shift+Tab');
    await expect(header(page).getByRole('link', { name: 'Donate' })).toBeFocused();
    await expect(header(page)).not.toHaveAttribute('data-hidden');
  });

  test('mega menu: keyboard operation and focus return', async ({ page }) => {
    await openHome(page);
    const causes = page.getByRole('button', { name: 'Causes' });
    await causes.focus();
    await page.keyboard.press('Enter');
    await expect(causes).toHaveAttribute('aria-expanded', 'true');
    const tile = header(page).getByRole('link', { name: /Crime Against Women/ });
    await expect(tile).toBeVisible();

    await page.keyboard.press('ArrowDown');
    await expect(tile).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(header(page).getByRole('link', { name: /Acid Attack/ })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(causes).toHaveAttribute('aria-expanded', 'false');
    await expect(causes).toBeFocused();

    // Arrows also move along the bar.
    await page.keyboard.press('ArrowRight');
    await expect(header(page).getByRole('link', { name: 'Programmes' })).toBeFocused();
  });

  test('media menu shows the content counts', async ({ page }) => {
    await openHome(page);
    await page.getByRole('button', { name: 'Media' }).click();
    const links = header(page).getByRole('link');
    await expect(links.filter({ hasText: 'Awards' })).toHaveText(/\(23\)/);
    await expect(links.filter({ hasText: 'Press' })).toHaveText(/\(12\)/);
    await expect(links.filter({ hasText: 'Photo Albums' })).toHaveText(/\(9\)/);
  });

  test('Ctrl+K searches the content', async ({ page }) => {
    await openHome(page);
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox', { name: 'Search' });
    await expect(input).toBeFocused();
    await input.fill('sonu sood');
    await expect(page.getByRole('option').first()).toContainText('Sonu Sood');
    await input.fill('akkayamma');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/programmes\/medical-reimbursement-for-akkayamma/);
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('opens, traps focus, expands Causes, closes on Esc', async ({ page }) => {
    await openHome(page);
    expect((await header(page).boundingBox())?.height).toBe(72);
    const trigger = page.getByRole('button', { name: 'Open menu' });
    await trigger.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: '+91-80-22343741' })).toHaveAttribute(
      'href',
      'tel:+918022343741',
    );

    await menu.getByRole('button', { name: 'Causes' }).click();
    await expect(menu.getByRole('link', { name: 'Trafficking' })).toBeVisible();
    await settle(page);
    await expectAccessible(page);

    // Focus never leaves the dialog, in either direction.
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press(key);
        expect(
          await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')),
        ).toBe(true);
      }
    }
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('floating Donate appears past the hero and hides at the footer', async ({ page }) => {
    await openHome(page);
    const pill = page.getByTestId('floating-donate');
    await expect(pill).toHaveCount(0);
    // The placeholder home page goes straight from hero to footer, so add room between them.
    await page.evaluate(() => {
      const spacer = document.createElement('div');
      spacer.style.height = '3000px';
      document.getElementById('main')!.append(spacer);
      window.scrollTo(0, 1500);
    });
    await expect(pill).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(pill).toHaveCount(0);
  });
});

test.describe('footer', () => {
  test('lists every office, contact, registration and social link', async ({ page }) => {
    await openHome(page);
    const footer = page.locator('footer');
    for (const text of [
      'No. 1/4, 1st Floor, Batra Chambers',
      'Bengaluru 560052',
      'No. 185, Infantry Road, 3rd floor',
      'Bellary 583104',
      'Door No. 423/B, 4th Ward',
      'Hospet 583201, Bellary District',
      'H-495/AABTH0326F',
      'BLR/2017-18/80G/10061',
      '94421690',
      'KA2018/183564',
      `© ${new Date().getFullYear()} Hothur Foundation. All rights reserved.`,
    ]) {
      await expect(footer).toContainText(text);
    }
    // PAN is unverified, so it must not be published.
    await expect(footer.getByText('PAN', { exact: true })).toHaveCount(0);

    await expect(footer.locator('a[href="tel:+918022343741"]')).toBeVisible();
    await expect(footer.locator('a[href="tel:+918022343645"]')).toBeVisible();
    await expect(footer.locator('a[href="mailto:contact@hothurfoundation.com"]')).toBeVisible();
    for (const name of ['Instagram', 'X (Twitter)', 'Facebook', 'YouTube']) {
      const link = footer.getByRole('link', { name });
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });
});

test.describe('cookie notice and skip link', () => {
  test('a cookie choice is stored and the notice stays away', async ({ page }) => {
    await openHome(page, { cookies: false });
    const notice = page.getByRole('region', { name: 'Cookie notice' });
    await expect(notice).toBeVisible();
    await notice.getByRole('button', { name: 'Essential only' }).click();
    await expect(notice).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('hothur:cookie-consent'))).toBe(
      'essential',
    );
    await page.reload();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
    await expect(notice).toHaveCount(0);
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await openHome(page);
    await page.locator('a[href="#main"]').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });
});

test.describe('accessibility (axe)', () => {
  test('home page', async ({ page }) => {
    await openHome(page, { cookies: false });
    await settle(page);
    await expectAccessible(page);
  });

  for (const name of ['Causes', 'Media']) {
    test(`${name} menu open`, async ({ page }) => {
      await openHome(page);
      await page.getByRole('button', { name }).click();
      await settle(page);
      await expectAccessible(page);
    });
  }

  test('search dialog open', async ({ page }) => {
    await openHome(page);
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await settle(page);
    await expectAccessible(page);
  });

  test('scrolled to the footer', async ({ page }) => {
    await openHome(page);
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(2500);
    await expectAccessible(page);
  });
});

test.describe('page transition', () => {
  const goHome = (page: Page) => page.getByTestId('home-link').click();

  test('wipes between /design-system and / in both directions', async ({ page }) => {
    await page.goto('/design-system');
    await expect(page.locator('[data-wipe]')).toHaveCount(0); // never on first load
    await page.waitForTimeout(2_000); // past the preloader's window
    await page.mouse.wheel(0, 600);
    await page.evaluate(() => {
      const w = window as Window & { __wipes?: number };
      w.__wipes = 0;
      new MutationObserver((records) => {
        for (const r of records)
          for (const n of r.addedNodes)
            if (n instanceof Element && n.matches('[data-wipe]')) w.__wipes!++;
      }).observe(document.body, { childList: true, subtree: true });
    });
    const wipes = () => page.evaluate(() => (window as Window & { __wipes?: number }).__wipes);

    await page.getByTestId('home-link').evaluate((el: HTMLElement) => el.click());
    await expect(page).toHaveURL('/');
    await expect.poll(wipes).toBe(1);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-wipe]')).toHaveCount(0);
    await expect(page.locator('main [data-page]')).toHaveCSS('opacity', '1');

    await page.goBack();
    await expect(page).toHaveURL('/design-system');
    await expect.poll(wipes).toBe(2);
    await expect(page.locator('[data-wipe]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Tricolour at night' })).toBeVisible();
  });

  test('reduced motion: no wipe', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/design-system');
    await page.waitForTimeout(2_000);
    await goHome(page);
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-wipe]')).toHaveCount(0);
    await expect(page.locator('main [data-page]')).toHaveCSS('opacity', '1');
  });
});
