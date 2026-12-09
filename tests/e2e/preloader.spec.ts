import { expect, test, type Page } from '@playwright/test';

/*
 * The bloom preloader (master plan §4). It plays on every full page load: entering the site or
 * refreshing.
 */

const overlay = (page: Page) => page.locator('[data-preloader]');

/**
 * Resolves true once GSAP takes over from the CSS fallback (the intro plays), or false if hydration
 * came so late (cold dev compile on a busy machine) that the intro was skipped.
 */
async function introPlays(page: Page): Promise<boolean> {
  await page.waitForFunction(
    () =>
      document.documentElement?.classList.contains('js-preloader') ||
      (document.readyState !== 'loading' && !document.querySelector('[data-preloader]')),
    undefined,
    { timeout: 20_000 },
  );
  return page.evaluate(() => document.documentElement.classList.contains('js-preloader'));
}

test.describe('preloader', () => {
  test('first visit: the overlay plays, then reveals the page after 4s', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(overlay(page)).toBeVisible();
    await expect(overlay(page)).toHaveAttribute('role', 'status');

    // Either GSAP takes over and plays the intro (4s from then), or hydration came so late
    // (cold dev compile) that the CSS fallback already hid it and React just removes it.
    const played = await introPlays(page);
    const start = Date.now();
    await expect(overlay(page)).toHaveCount(0, { timeout: 5_000 });
    // The whole animation plays: the page is not revealed early.
    if (played) expect(Date.now() - start).toBeGreaterThan(3_500);

    const main = page.getByRole('main');
    await expect(main).toBeVisible();
    // Focus moves to <main> when the intro played to the end (not when a late, cold dev
    // hydration handed over to the CSS fallback).
    if (played && (await main.getAttribute('tabindex')) === '-1') await expect(main).toBeFocused();
    await expect(main).not.toHaveAttribute('aria-busy');
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('refreshing the page plays it again', async ({ page }) => {
    await page.goto('/');
    await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });

    await page.reload({ waitUntil: 'commit' });
    await expect(overlay(page)).toBeVisible();
    await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });
    await expect(page.getByRole('main')).toBeVisible();
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('static flower, then a quick fade: gone within 1s', async ({ page }) => {
      // Measure in the page: from first paint to the end of the overlay's fade.
      await page.addInitScript(() => {
        const w = window as Window & { __fadeStart?: number; __fadeEnd?: number; __petal?: string };
        const isFade = (event: AnimationEvent) => event.animationName === 'preloader-fallback';
        document.addEventListener(
          'animationstart',
          (event) => {
            if (!isFade(event)) return;
            w.__fadeStart = performance.now();
            const petal = document.querySelector('[data-preloader] [data-petal="0"]');
            if (petal) w.__petal = getComputedStyle(petal).opacity;
          },
          true,
        );
        document.addEventListener(
          'animationend',
          (event) => {
            if (isFade(event)) w.__fadeEnd = performance.now();
          },
          true,
        );
      });
      await page.goto('/', { waitUntil: 'commit' });
      // Recorded in the page, so a busy test machine cannot miss the short-lived overlay.
      await page.waitForFunction(
        () => (window as Window & { __fadeEnd?: number }).__fadeEnd,
        undefined,
        {
          timeout: 5_000,
        },
      );
      // The bloom never plays: the static flower is fully visible while the overlay shows.
      expect(await page.evaluate(() => (window as Window & { __petal?: string }).__petal)).toBe(
        '1',
      );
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
    test.skip(!(await introPlays(page)), 'Hydration too late: the intro was skipped');
    await page.keyboard.press('Escape');
    // The full preloader takes 4s; the skipped exit runs at double speed (~0.5s).
    await expect(overlay(page)).toHaveCount(0, { timeout: 1_000 });
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('"Skip intro" is the first focusable element and skips', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    test.skip(!(await introPlays(page)), 'Hydration too late: the intro was skipped');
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
