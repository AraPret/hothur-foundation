import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Matches SHOW_HERO_CONTROLS in src/components/hero/constants.ts. Set both together.
const CONTROLS_SHOWN: boolean = false;

const hero = (page: Page) => page.locator('#hero');
const headline = (page: Page) => hero(page).getByRole('heading', { level: 2 });
const pause = (page: Page) => hero(page).getByRole('button', { name: 'Pause slideshow' });
const next = (page: Page) => hero(page).getByRole('button', { name: 'Next slide' });
const isPlaying = (page: Page) =>
  expect(hero(page)).toHaveAttribute('data-playing', 'true', { timeout: 10_000 });
const isStopped = (page: Page) => expect(hero(page)).not.toHaveAttribute('data-playing');

async function open(page: Page, query = '') {
  await page.addInitScript(() => localStorage.setItem('hothur:cookie-consent', 'essential'));
  await page.goto(`/${query}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
  // The preloader moves focus to <main>; keep the pointer off the hero.
  await page.mouse.move(0, 0);
}

test.describe('hero slider', () => {
  test('WebGL draws the photo, and next/previous change the slide', async ({ page }) => {
    test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
    await open(page, '?lowend=0');
    await pause(page).click(); // autoplay must not move on mid-test
    await expect(hero(page)).toHaveAttribute('data-visual', 'webgl', { timeout: 15_000 });
    await expect(hero(page).locator('canvas')).toBeVisible();

    await next(page).click();
    await expect(headline(page)).toHaveAccessibleName('A Tradition of Giving');
    await expect(hero(page).getByRole('group', { name: '2 of 13' })).toBeVisible();
    // Only the active slide's text exists.
    await expect(hero(page).locator('h2')).toHaveCount(1);

    await hero(page).getByRole('button', { name: 'Previous slide' }).click();
    await hero(page).getByRole('button', { name: 'Previous slide' }).click();
    await expect(headline(page)).toHaveAccessibleName('Recognised Worldwide'); // loops
  });

  test('petals jump to their slide; arrow keys and dragging work', async ({ page }) => {
    test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
    await open(page, '?lowend=1');
    await expect(hero(page).getByRole('button', { name: /^Go to slide/ })).toHaveCount(13);
    await hero(page).getByRole('button', { name: 'Go to slide 4: No One Sleeps Hungry' }).click();
    await expect(headline(page)).toHaveAccessibleName('No One Sleeps Hungry');

    await next(page).focus();
    await page.keyboard.press('ArrowRight');
    await expect(headline(page)).toHaveAccessibleName('Crime Against Women');
    await page.keyboard.press('ArrowLeft');
    await expect(headline(page)).toHaveAccessibleName('No One Sleeps Hungry');

    // Drag left across the photo.
    await page.mouse.move(1000, 250);
    await page.mouse.down();
    await page.mouse.move(300, 250, { steps: 8 });
    await page.mouse.up();
    await expect(headline(page)).toHaveAccessibleName('Crime Against Women');
  });

  test('autoplay advances after 6.5s and the pause button stops it', async ({ page }) => {
    test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
    test.setTimeout(60_000);
    await open(page, '?lowend=1');
    const live = hero(page).locator('p[aria-live]');
    await isPlaying(page);
    await expect(live).toHaveAttribute('aria-live', 'off');
    await expect(headline(page)).toHaveAccessibleName('A Tradition of Giving', { timeout: 9_000 });

    await pause(page).click();
    await expect(pause(page)).toHaveAttribute('aria-pressed', 'true');
    await isStopped(page);
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(8_000);
    await expect(headline(page)).toHaveAccessibleName('A Tradition of Giving');

    await next(page).click();
    await expect(live).toHaveText('Slide 3 of 13: Scars Will Not Stop Them');
  });

  test('autoplay pauses on hover, keyboard focus, off-screen and in a hidden tab', async ({
    page,
  }) => {
    test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
    test.setTimeout(60_000);
    await open(page, '?lowend=1');
    await isPlaying(page);

    await pause(page).hover();
    await isStopped(page);
    await page.mouse.move(640, 5); // the header, outside the hero
    await isPlaying(page);

    await page.getByRole('main').focus();
    await page.keyboard.press('Tab');
    await expect(hero(page).locator(':focus-visible')).toHaveCount(1);
    await isStopped(page);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await isPlaying(page);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await isStopped(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await isPlaying(page);

    const before = await hero(page).locator('p[aria-live]').textContent();
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(7_500);
    expect(await hero(page).locator('p[aria-live]').textContent()).toBe(before);
  });

  test('low-end fallback: photos crossfade, no canvas', async ({ page }) => {
    test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
    await open(page, '?lowend=1');
    await expect(hero(page)).toHaveAttribute('data-visual', 'photos');
    await next(page).click();
    const photo = hero(page).locator('[data-photo="active"]');
    await expect(photo).toHaveCSS('animation-name', 'hero-fade');
    await expect(photo).toHaveCSS('opacity', '1');
    await expect(photo.getByRole('img')).toHaveAccessibleName(/Meer Foundation/);
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('impact stats', async ({ page }) => {
    await open(page, '?lowend=1');
    await hero(page).getByRole('link', { name: 'Scroll' }).click();
    const impact = page.locator('#impact');
    await expect(impact).toBeInViewport();
    for (const text of ['730+', '10.5M+', 'Since 2011', '3']) {
      await expect(
        impact.locator('[data-counter] .sr-only', { hasText: text }).first(),
      ).toBeAttached();
    }
    await expect(impact.locator('[data-counter] [aria-hidden]').first()).toHaveText('730+', {
      timeout: 6_000,
    });
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page);
    if (CONTROLS_SHOWN) await pause(page).click();
    await page.waitForTimeout(1_500);
    const { violations } = await new AxeBuilder({ page })
      .include('#hero')
      .include('#impact')
      .analyze();
    expect(
      violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('starts paused, with photos only', async ({ page }) => {
      test.skip(!CONTROLS_SHOWN, 'the hero controls are hidden');
      await page.goto('/');
      await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
      await expect(pause(page)).toHaveAttribute('aria-pressed', 'true');
      await isStopped(page);
      await expect(page.locator('canvas')).toHaveCount(0);
      await next(page).click();
      await expect(headline(page)).toHaveAccessibleName('A Tradition of Giving');
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('slide 1 is complete', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2_600); // the preloader's CSS fallback
      await expect(headline(page)).toBeVisible();
      await expect(hero(page).getByRole('link', { name: 'Donate' })).toBeVisible();
      const img = hero(page).locator('img[data-hero-first]');
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    });
  });
});
