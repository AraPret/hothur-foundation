import { expect, test, type Page } from '@playwright/test';

/*
 * The bloom preloader (master plan §4). Each test gets a fresh browser context, so a fresh
 * sessionStorage: the intro plays on the first visit.
 */

const overlay = (page: Page) => page.locator('[data-preloader]');

/** GSAP took over from the CSS fallback (hydrated in time to play the intro). */
const gsapStarted = (page: Page) =>
  page.waitForFunction(() => document.documentElement?.classList.contains('js-preloader'));

test.describe('preloader', () => {
  test('first visit: the overlay plays, then reveals the page within 3s', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(overlay(page)).toBeVisible();
    await expect(overlay(page)).toHaveAttribute('role', 'status');

    // Either GSAP takes over and plays the intro (≤ 2.6s from then), or hydration came so late
    // (cold dev compile) that the CSS fallback already hid it and React just removes it.
    await page.waitForFunction(
      () =>
        document.documentElement?.classList.contains('js-preloader') ||
        !document.querySelector('[data-preloader]'),
      undefined,
      { timeout: 20_000 },
    );
    const played = await page.evaluate(() =>
      document.documentElement.classList.contains('js-preloader'),
    );
    await expect(overlay(page)).toHaveCount(0, { timeout: 3_000 });

    const main = page.getByRole('main');
    await expect(main).toBeVisible();
    if (played) await expect(main).toBeFocused();
    await expect(main).not.toHaveAttribute('aria-busy');
    expect(await page.evaluate(() => sessionStorage.getItem('hothur:preloader-seen'))).toBe('1');
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('reload in the same session: no overlay', async ({ page }) => {
    await page.goto('/');
    await expect(overlay(page)).toHaveCount(0, { timeout: 5_000 });

    // Record whether the overlay is ever painted (visible) during the reload.
    await page.addInitScript(() => {
      const w = window as Window & { __overlaySeen?: boolean };
      w.__overlaySeen = false;
      new MutationObserver(() => {
        const el = document.querySelector('[data-preloader]');
        if (el && getComputedStyle(el).display !== 'none') w.__overlaySeen = true;
      }).observe(document, { childList: true, subtree: true, attributes: true });
    });
    await page.reload();
    // Hidden by the inline script before it is parsed, then removed once React hydrates.
    await expect(overlay(page)).toBeHidden();
    await expect(overlay(page)).toHaveCount(0, { timeout: 3_000 });
    expect(
      await page.evaluate(() => (window as Window & { __overlaySeen?: boolean }).__overlaySeen),
    ).toBe(false);
    await expect(page.getByRole('main')).toBeVisible();
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('static flower, then a quick fade: gone within 1s', async ({ page }) => {
      // Measure in the page: from first paint to the end of the overlay's fade.
      await page.addInitScript(() => {
        const w = window as Window & { __fadeEnd?: number };
        document.addEventListener(
          'animationend',
          (event) => {
            if (event.animationName === 'preloader-fallback') w.__fadeEnd = performance.now();
          },
          true,
        );
      });
      await page.goto('/', { waitUntil: 'commit' });
      await expect(overlay(page)).toBeVisible();
      // The bloom never plays: petals are visible from the first frame.
      await expect(overlay(page).locator('[data-petal="0"]')).toHaveCSS('opacity', '1');
      await expect(overlay(page)).toBeHidden({ timeout: 2_000 });
      const { fadeEnd, firstPaint } = await page.evaluate(() => ({
        fadeEnd: (window as Window & { __fadeEnd?: number }).__fadeEnd ?? Infinity,
        firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime ?? 0,
      }));
      // 400ms hold + 300ms fade.
      expect(fadeEnd - firstPaint).toBeLessThan(1_000);
      await expect(overlay(page)).toHaveCount(0, { timeout: 2_000 });
      await expect(page.getByRole('main')).toBeVisible();
    });
  });

  test('Esc skips straight to the exit', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await gsapStarted(page);
    await page.keyboard.press('Escape');
    // The full intro takes ~2.5s; the skipped exit runs at double speed (~0.45s).
    await expect(overlay(page)).toHaveCount(0, { timeout: 1_000 });
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('"Skip intro" is the first focusable element and skips', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await gsapStarted(page);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('button', { name: 'Skip intro' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(overlay(page)).toHaveCount(0, { timeout: 1_000 });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the overlay hides itself after 2s', async ({ page }) => {
      await page.goto('/');
      await expect(overlay(page)).toBeVisible();
      // CSS fallback: 2s delay + 0.4s fade, then visibility: hidden.
      await expect(overlay(page)).toBeHidden({ timeout: 3_500 });
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  });
});
