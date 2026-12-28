import { expect, test, type Page } from '@playwright/test';

/** Track every WebGL context the page creates, so we can assert they are released. */
async function trackWebGL(page: Page) {
  await page.addInitScript(() => {
    const contexts: Array<WebGLRenderingContext | WebGL2RenderingContext> = [];
    (window as unknown as { __webgl: typeof contexts }).__webgl = contexts;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      const ctx = (original as (...a: unknown[]) => RenderingContext | null).call(
        this,
        type,
        ...args,
      );
      if (ctx && (type === 'webgl' || type === 'webgl2')) {
        contexts.push(ctx as WebGL2RenderingContext);
      }
      return ctx;
    } as typeof original;
  });
}

/** ScrollTriggers whose element is gone or in a hidden (preserved) route: these are leaks. */
const leakedScrollTriggers = (page: Page) =>
  page.evaluate(() => {
    const motion = (
      window as unknown as {
        __hothurMotion?: { ScrollTrigger: { getAll: () => { trigger?: Element }[] } };
      }
    ).__hothurMotion;
    return motion?.ScrollTrigger.getAll().filter((t) => !t.trigger?.checkVisibility()).length ?? -1;
  });

const liveScrollTriggers = (page: Page) =>
  page.evaluate(() => {
    const motion = (
      window as unknown as { __hothurMotion?: { ScrollTrigger: { getAll: () => unknown[] } } }
    ).__hothurMotion;
    return motion ? motion.ScrollTrigger.getAll().length : -1;
  });

const liveWebGLContexts = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __webgl: WebGLRenderingContext[] }).__webgl.filter(
        (gl) => !gl.isContextLost(),
      ).length,
  );

test.describe('motion system', () => {
  test('smooth scroll, reveals, counters and 3D run, then clean up on navigation', async ({
    page,
  }) => {
    await trackWebGL(page);
    await page.goto('/design-system?lowend=0');

    // Lenis is active and owns the scroll.
    await expect(page.locator('html')).toHaveClass(/\blenis\b/);
    await expect(page.getByTestId('motion-flags')).toContainText('smooth scroll (Lenis): on');

    // Headings are split by SplitText.
    const heading = page.locator('.split-heading').first();
    await heading.scrollIntoViewIfNeeded();
    await expect(heading.locator('div').first()).toBeAttached();
    await expect(heading).toHaveAttribute('aria-label', /every hand\s*lifts a life/i);

    // Counters start at 0 below the fold and count up to the final value.
    const counter = page.locator('[data-counter]').first();
    await expect(counter.locator('[aria-hidden="true"]')).toContainText('0');
    await counter.scrollIntoViewIfNeeded();
    await expect(counter.locator('[aria-hidden="true"]')).toHaveText('1,25,000+', {
      timeout: 5000,
    });

    // GSAP is loaded (-1 means no handle). Reveals and counters start from an IntersectionObserver
    // (whenReached), so once they have played no ScrollTrigger needs to stay alive here.
    expect(await liveScrollTriggers(page)).toBeGreaterThanOrEqual(0);

    // The 3D scene mounts a canvas when it comes into view (unless the device is detected low-end).
    const stage = page.locator('[data-lazy-canvas]');
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).not.toHaveAttribute('data-lazy-canvas', 'pending');
    const mode = await stage.getAttribute('data-lazy-canvas');
    if (mode === 'canvas') {
      await expect(stage.locator('canvas')).toBeVisible();
      // R3F inserts the <canvas> first and creates the renderer once the container is measured.
      await expect.poll(() => liveWebGLContexts(page)).toBeGreaterThan(0);
    }

    // Client-side navigation away: no ScrollTriggers and no WebGL contexts survive.
    await page.getByTestId('home-link').click();
    await expect(page).toHaveURL('/');
    await expect.poll(() => leakedScrollTriggers(page)).toBe(0);
    // Only the hero's own canvas may be alive here.
    await expect.poll(() => liveWebGLContexts(page)).toBeLessThanOrEqual(1);

    // Back: the route is restored from its hidden <Activity>, and the scene comes back with one
    // fresh context.
    if (mode === 'canvas') {
      // Wake the home page's Bloom scene too, then leave: only the test scene may survive.
      await page.locator('#reach').scrollIntoViewIfNeeded();
      await expect(page.locator('#reach canvas')).toBeVisible({ timeout: 15_000 });
      await page.goBack();
      await expect(page).toHaveURL(/\/design-system/);
      await page.locator('#motion-3d [data-lazy-canvas]').scrollIntoViewIfNeeded();
      await expect(page.locator('#motion-3d [data-lazy-canvas] canvas')).toBeVisible();
      await expect.poll(() => liveWebGLContexts(page)).toBe(1);
    }
  });

  test('reduced motion: native scroll, no split/tilt/magnetic, final counters, 3D fallback', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/design-system');

    await expect(page.getByTestId('motion-flags')).toContainText('reduced motion: on');
    await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
    await expect(page.getByTestId('motion-flags')).toContainText('smooth scroll (Lenis): off');

    // Headings are never split.
    await expect(page.locator('.split-heading').first().locator('div')).toHaveCount(0);

    // Counters show the final value immediately, even below the fold.
    await expect(page.locator('[data-counter] [aria-hidden="true"]').first()).toHaveText(
      '1,25,000+',
    );

    // Pointer effects are off.
    await expect(page.locator('[data-magnetic]')).toHaveCount(0);
    await expect(page.locator('[data-tilt]')).toHaveCount(0);

    // 3D shows the static fallback.
    await expect(page.locator('[data-lazy-canvas]')).toHaveAttribute(
      'data-lazy-canvas',
      'fallback',
    );
    await expect(page.locator('#motion-3d [data-lazy-canvas] canvas')).toHaveCount(0);
  });
});
