import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { causes } from '../../src/content/causes';

const CAW = causes.find((c) => c.slug === 'crime-against-women')!;
const ACID = causes.find((c) => c.slug === 'acid-attack')!;
const DV = causes.find((c) => c.slug === 'domestic-violence')!;
const TR = causes.find((c) => c.slug === 'trafficking')!;
const CM = causes.find((c) => c.slug === 'child-marriage')!;

async function open(page: Page, path: string) {
  await page.addInitScript(() => localStorage.setItem('hothur:cookie-consent', 'essential'));
  await page.goto(path);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
}

/** Scrolls the whole page, so that every reveal has played. */
async function passEverySection(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await page.waitForTimeout(1_500);
}

const leakedScrollTriggers = (page: Page) =>
  page.evaluate(() => {
    const motion = (
      window as unknown as {
        __hothurMotion?: { ScrollTrigger: { getAll: () => { trigger?: Element }[] } };
      }
    ).__hothurMotion;
    return motion?.ScrollTrigger.getAll().filter((t) => !t.trigger?.checkVisibility()).length ?? -1;
  });

test.describe('homepage cards open their cause pages', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  for (const [i, cause] of causes.entries()) {
    test(`card ${i + 1}: ${cause.title}`, async ({ page }) => {
      await open(page, '/?lowend=1');
      const card = page.locator('#causes').getByRole('article', { name: cause.title });
      await card.scrollIntoViewIfNeeded();
      await card.evaluate((el) => el.scrollIntoView({ inline: 'center', block: 'center' }));
      // Anywhere on the card: here its photo, well away from the button.
      const box = (await card.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.25);
      await expect(page).toHaveURL(`/causes/${cause.slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        cause.pageTitle ?? cause.title,
      );
    });
  }

  test('pressing Enter on the card link opens the page', async ({ page }) => {
    await open(page, '/?lowend=1');
    await page
      .locator('#causes')
      .getByRole('link', { name: /Learn More/ })
      .focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/causes/crime-against-women');
  });
});

test.describe('Crimes Against Women', () => {
  test('every paragraph and statistic is visible', async ({ page }) => {
    await open(page, `/causes/${CAW.slug}`);
    await passEverySection(page);
    const main = page.locator('main');
    for (const section of CAW.body) {
      for (const paragraph of section.paragraphs) {
        const p = main.locator('p', { hasText: paragraph.slice(0, 60) }).first();
        await expect(p).toBeVisible();
        await expect(p).toHaveCSS('opacity', '1');
      }
    }
    await expect(page.locator('#stats [data-counter] [aria-hidden="true"]')).toHaveText([
      '30%',
      '27%',
      '44%',
      '52%',
      '71%',
    ]);
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/TODO|lorem ipsum|placeholder/i);
  });

  test('topic explorer: clicking a topic scrolls to it and marks it', async ({ page }) => {
    await open(page, `/causes/${CAW.slug}`);
    const nav = page.getByRole('navigation', { name: 'Topics' });
    await nav.scrollIntoViewIfNeeded();
    await nav.getByRole('link', { name: /Rape/ }).click();
    await expect(page.locator('#topic-rape h3')).toBeInViewport();
    await expect(page.locator('#topic-rape h3')).toBeFocused();
    await expect(nav.getByRole('link', { name: /Rape/ })).toHaveAttribute('aria-current', 'true');
    // The list stays on screen beside the text.
    await expect(nav).toBeInViewport();
    // Scrolling back to the first topic moves the mark with it (once the smooth scroll is done).
    await page.waitForFunction(
      () => !document.documentElement.classList.contains('lenis-scrolling'),
    );
    await page.locator('#topic-dowry').evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await expect(nav.getByRole('link', { name: /Dowry/ })).toHaveAttribute('aria-current', 'true');
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    test('compact sticky topic links above the stacked sections', async ({ page }) => {
      await open(page, `/causes/${CAW.slug}`);
      await page
        .locator('#topic-sexual-harassment')
        .evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const nav = page.getByRole('navigation', { name: 'Topics' });
      await expect(nav).toBeInViewport();
      const box = (await nav.boundingBox())!;
      expect(box.height).toBeLessThan(80);
      for (const link of await nav.getByRole('link').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page, `/causes/${CAW.slug}`);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the final state, with nothing hidden', async ({ page }) => {
      await open(page, `/causes/${CAW.slug}`);
      await expect(page.locator('#hero h1')).toHaveCSS('opacity', '1');
      await page.locator('#stats').scrollIntoViewIfNeeded();
      await expect(page.locator('#stats [data-counter] [aria-hidden="true"]').first()).toHaveText(
        '30%',
      );
      // The 1 in 3 figure shows its lit petal straight away.
      await page.locator('#story figure').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-petal-lit]')).toHaveCSS('opacity', '1');
    });
  });
});

test.describe('Acid Attack', () => {
  const path = `/causes/${ACID.slug}`;
  const paragraphs = ACID.body.flatMap((s) => s.paragraphs);

  test('every paragraph and statistic is visible, in full', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const main = page.locator('main');
    for (const paragraph of paragraphs) {
      // Outside the hero: its blurb opens with the same words as the first paragraph.
      const p = main.locator('section:not(#hero) p', { hasText: paragraph.slice(0, 60) }).first();
      await expect(p).toBeVisible();
      await expect(p).toHaveCSS('opacity', '1');
      expect((await p.innerText()).replace(/\s+/g, ' ')).toBe(paragraph);
    }
    for (const stat of ACID.stats) {
      await expect(main.locator('[data-stat]', { hasText: stat.description! })).toBeVisible();
    }
    // The wave has played: one lit dot, 227 dimmed.
    await expect(page.locator('[data-dot-lit]')).toHaveCount(1);
    await expect(page.locator('[data-dot-dim]').first()).toHaveCSS('fill-opacity', '0.28');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/TODO|lorem ipsum|placeholder/i);
  });

  test('desktop: the whole portrait is on screen beside the text, nothing over it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    const img = page.locator('#hero [data-hero-portrait] img');
    await expect(img).toBeInViewport({ ratio: 1 });
    const photo = (await img.boundingBox())!;
    const title = (await page.locator('#hero h1').boundingBox())!;
    expect(title.x + title.width).toBeLessThanOrEqual(photo.x); // side by side
    // The element at the centre of the photo is the photo itself.
    const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, {
      x: photo.x + photo.width / 2,
      y: photo.y + photo.height / 3,
    });
    expect(hit).toBe('IMG');
  });

  test('desktop: the dot grid holds still briefly, and rings the dot under the mouse', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    const section = page.locator('#conviction');
    const height = (await section.boundingBox())!.height;
    expect(height).toBeGreaterThan(900 * 1.4);
    expect(height).toBeLessThan(900 * 2.2);
    const grid = page.locator('[data-conviction-grid]');
    await grid.scrollIntoViewIfNeeded();
    const box = (await grid.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(grid.locator('circle:not([data-dot]):not([data-dot-glow])')).toHaveCSS(
      'opacity',
      '1',
    );
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    test('portrait above the text, nothing pinned', async ({ page }) => {
      await open(page, path);
      const photo = (await page.locator('#hero [data-hero-portrait] img').boundingBox())!;
      const title = (await page.locator('#hero h1').boundingBox())!;
      expect(photo.y + photo.height).toBeLessThanOrEqual(title.y);
      expect(photo.width).toBeLessThanOrEqual(390);
      const sticky = await page
        .locator('#conviction *')
        .evaluateAll(
          (els) => els.filter((el) => getComputedStyle(el).position === 'sticky').length,
        );
      expect(sticky).toBe(0);
    });
  });

  test('keyboard: no stops inside the figures, visible focus on the Ara Lumière link', async ({
    page,
  }) => {
    await open(page, path);
    const stops: string[] = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'body';
        if (el.closest('svg')) return 'svg';
        return `${el.closest('section')?.id ?? 'page'}:${el.getAttribute('href') ?? el.tagName}`;
      });
      stops.push(where);
      if (where === 'ara-lumiere:/ara-lumiere') break;
    }
    expect(stops).not.toContain('svg');
    expect(stops.at(-1)).toBe('ara-lumiere:/ara-lumiere');
    const outline = await page.evaluate(
      () => getComputedStyle(document.activeElement!, '::after').outlineStyle,
    );
    expect(outline).toBe('solid');
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the finished grid, highlights and flower straight away', async ({ page }) => {
      await open(page, path);
      await page.locator('#conviction').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-dot-lit]')).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-dot-dim]').first()).toHaveCSS('fill-opacity', '0.28');
      await expect(page.locator('#story [data-emphasis]').first()).toHaveCSS(
        'background-size',
        '100% 100%',
      );
      await page.locator('#skin-banking').scrollIntoViewIfNeeded();
      await expect(page.locator('#skin-banking [data-petal]').first()).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-line-fill]')).toHaveCSS('transform', 'none');
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('everything is there and readable', async ({ page }) => {
      await page.goto(path);
      const main = page.locator('main');
      for (const paragraph of paragraphs) {
        await expect(main.getByText(paragraph.slice(0, 60)).first()).toBeAttached();
      }
      await expect(page.locator('[data-dot]')).toHaveCount(228);
      await expect(page.locator('#hero h1')).toHaveText(ACID.title);
      await expect(page.locator('#ara-lumiere a[href="/ara-lumiere"]')).toBeAttached();
      // Nothing waits for a script to become visible.
      for (const id of ['story', 'conviction', 'hidden-scale', 'recovery', 'skin-banking']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await expect(page.locator(`#${id} h2`)).toBeVisible();
      }
    });
  });
});

test.describe('Domestic Violence', () => {
  const path = `/causes/${DV.slug}`;
  const paragraphs = DV.body.flatMap((s) => s.paragraphs);
  /** The neutral site, answered locally so the tests never reach the internet. */
  const NEUTRAL = /^https:\/\/www\.google\.com\//;
  const stubNeutralSite = (page: Page) =>
    page.route(NEUTRAL, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<title>Neutral</title><p>Neutral</p>' }),
    );

  /**
   * Where the hero photo's eyes are on screen, from the picture's size and object-position
   * (in the picture: left eye 38–55% across and 16–32% down, right eye 71–83% and 16–26%).
   */
  const eyes = (page: Page) =>
    page.locator('#hero [data-hero-photo] img').evaluate((el) => {
      const img = el as HTMLImageElement;
      const box = img.getBoundingClientRect();
      const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
      const [w, h] = [img.naturalWidth * scale, img.naturalHeight * scale];
      const [x = '50%', y = '50%'] = getComputedStyle(img).objectPosition.split(/\s(?![^(]*\))/);
      // Percentages in object-position are of the free space (frame − picture).
      const resolve = (value: string, free: number) => {
        const probe = document.createElement('div');
        probe.style.position = 'fixed';
        probe.style.left = value.replace(
          /(-?\d+(?:\.\d+)?)%/g,
          (_, n: string) => `${(Number(n) / 100) * free}px`,
        );
        document.body.append(probe);
        const px = probe.getBoundingClientRect().x;
        probe.remove();
        return px;
      };
      const left = box.x + resolve(x, box.width - w);
      const top = box.y + resolve(y, box.height - h);
      const rect = (x0: number, x1: number, y1: number) => ({
        x: left + w * x0,
        y: top + h * 0.16,
        width: w * (x1 - x0),
        height: h * (y1 - 0.16),
      });
      return [rect(0.38, 0.55, 0.32), rect(0.71, 0.83, 0.26)];
    });
  type Box = { x: number; y: number; width: number; height: number };
  const overlaps = (a: Box, b: Box) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  /** The eyes that are on screen are not under any hero text, the header or the quick exit. */
  async function expectEyesClear(page: Page) {
    const covers = [
      ...(await page.locator('#hero [data-rise]').all()),
      page.locator('header').first(),
      page.locator('[data-quick-exit]'),
    ];
    const boxes = (await Promise.all(covers.map((l) => l.boundingBox()))).filter(
      (b): b is Box => b !== null,
    );
    const width = page.viewportSize()!.width;
    const visible = (await eyes(page)).filter((e) => e.x >= 0 && e.x + e.width <= width);
    expect(visible.length).toBeGreaterThan(0);
    for (const eye of visible) for (const box of boxes) expect(overlaps(eye, box)).toBe(false);
  }

  test('every paragraph and statistic is visible, in full', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const main = page.locator('main');
    for (const paragraph of paragraphs) {
      const p = main.locator('section:not(#hero) p', { hasText: paragraph.slice(0, 60) }).first();
      await expect(p).toBeVisible();
      await expect(p).toHaveCSS('opacity', '1');
      expect((await p.innerText()).replace(/\s+/g, ' ')).toBe(paragraph);
    }
    for (const stat of DV.stats) {
      await expect(main.locator('[data-stat]', { hasText: stat.description! })).toBeVisible();
    }
    await expect(page.locator('#numbers [data-counter] [aria-hidden="true"]')).toHaveText([
      '92%',
      '3rd',
      '14%',
    ]);
    // Every large word is sharp once passed.
    for (const word of await page.locator('[data-forms-word]').all()) {
      await expect(word).toHaveCSS('opacity', '1');
    }
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/TODO|lorem ipsum|placeholder/i);
  });

  test.describe('quick exit', () => {
    test('a click leaves for a neutral site and Back does not return here', async ({ page }) => {
      await stubNeutralSite(page);
      await open(page, '/?lowend=1');
      await page.goto(path);
      await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
      await page.getByRole('link', { name: 'Leave this page' }).click();
      await expect(page).toHaveURL(NEUTRAL);
      await page.goBack();
      await expect(page).not.toHaveURL(new RegExp(path));
    });

    test('stays on screen while scrolling, under the header', async ({ page }) => {
      await open(page, path);
      const exit = page.getByRole('link', { name: 'Leave this page' });
      for (const id of ['story', 'numbers', 'safe-place', 'more-causes']) {
        await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await expect(exit).toBeInViewport({ ratio: 1 });
      }
    });

    test('keyboard: reached early with Tab, Enter leaves; Escape does nothing', async ({
      page,
    }) => {
      await stubNeutralSite(page);
      await open(page, path);
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await expect(page).toHaveURL(new RegExp(path));
      let reached = false;
      for (let i = 0; i < 30 && !reached; i++) {
        await page.keyboard.press('Tab');
        reached = await page.evaluate(() =>
          Boolean(document.activeElement?.hasAttribute('data-quick-exit')),
        );
      }
      expect(reached).toBe(true);
      const outline = await page.evaluate(
        () => getComputedStyle(document.activeElement!).outlineStyle,
      );
      expect(outline).toBe('solid');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(NEUTRAL);
    });

    test.describe('phone', () => {
      test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

      test('clear of the cookie notice and the floating Donate button', async ({ page }) => {
        // First visit: the cookie notice is up.
        await page.goto(path);
        await page.keyboard.press('Escape');
        await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
        const exit = page.getByRole('link', { name: 'Leave this page' });
        const notice = page.getByRole('region', { name: 'Cookie notice' });
        await expect(notice).toBeVisible();
        const overlap = (a: DOMRect | null, b: DOMRect | null) =>
          !!a &&
          !!b &&
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height;
        const boxOf = async (l: ReturnType<Page['locator']>) =>
          (await l.boundingBox()) as DOMRect | null;
        expect(overlap(await boxOf(exit), await boxOf(notice))).toBe(false);
        await notice.getByRole('button', { name: 'Essential only' }).click();
        // Past the hero: the floating Donate pill is up.
        await page.locator('#numbers').evaluate((el) => el.scrollIntoView({ block: 'center' }));
        const donate = page.getByTestId('floating-donate');
        await expect(donate).toBeVisible();
        expect(overlap(await boxOf(exit), await boxOf(donate))).toBe(false);
        const box = (await exit.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
      });
    });
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    test('the photo above the text, the eyes clear; nothing sticky', async ({ page }) => {
      await open(page, path);
      const photo = (await page.locator('#hero [data-hero-photo]').boundingBox())!;
      const title = (await page.locator('#hero h1').boundingBox())!;
      // The eyes are in the upper half of the frame; the text starts below it.
      expect(title.y).toBeGreaterThan(photo.y + photo.height * 0.5);
      await expectEyesClear(page);
      const sticky = await page
        .locator('main *')
        .evaluateAll(
          (els) => els.filter((el) => getComputedStyle(el).position === 'sticky').length,
        );
      expect(sticky).toBe(0);
    });
  });

  for (const [width, height] of [
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ] as const) {
    test(`the eyes are clear at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, path);
      await expectEyesClear(page);
    });
  }

  test.describe('desktop', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('the eyes are clear of the text, the header and the quick exit', async ({ page }) => {
      await open(page, path);
      await expectEyesClear(page);
    });

    test('one short sticky part, and the words light the paragraph', async ({ page }) => {
      await open(page, path);
      const sticky = await page
        .locator('main *')
        .evaluateAll((els) =>
          els
            .filter((el) => getComputedStyle(el).position === 'sticky')
            .map((el) => el.closest('section')?.id),
        );
      expect(sticky).toEqual(['story']);
      const story = (await page.locator('#story').boundingBox())!;
      expect(story.height).toBeLessThan(900 * 2.4);

      const words = page.locator('[data-forms-word]');
      await words.nth(2).scrollIntoViewIfNeeded();
      await words.nth(2).hover();
      const marks = page.locator('[data-forms-paragraph] [data-emphasis]');
      await expect(marks.nth(2)).toHaveAttribute('data-active', '');
      await expect(marks.filter({ has: page.locator('xpath=self::*[@data-active]') })).toHaveCount(
        1,
      );
      // Keyboard: focusing a word does the same.
      await words.nth(0).focus();
      await expect(marks.nth(0)).toHaveAttribute('data-active', '');
      await expect(marks.nth(2)).not.toHaveAttribute('data-active', '');
    });
  });

  test('the Hothur Empowers link opens the homepage initiatives', async ({ page }) => {
    await open(page, path);
    const link = page.locator('#safe-place').getByRole('link', { name: '#HothurEmpowers' });
    await expect(link).toHaveAttribute('href', '/#initiatives');
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the finished page straight away', async ({ page }) => {
      await open(page, path);
      await expect(page.locator('[data-hero-veil]')).toHaveCSS('opacity', '0');
      await page.locator('#story').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-forms-word]').first()).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-forms-word]').first()).toHaveCSS('filter', 'none');
      await page.locator('#numbers').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-ring-fill]')).toHaveAttribute('stroke-dasharray', '14 100');
      await expect(page.locator('#numbers [data-counter] [aria-hidden="true"]').first()).toHaveText(
        '92%',
      );
      await expect(page.locator('#numbers [data-petal-lit]')).toHaveCSS('opacity', '1');
      await page.locator('#safe-place').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-shelter-marker]').last()).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-shelter-line]').first()).toHaveCSS(
        'stroke-dashoffset',
        '0px',
      );
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('everything is there, and the quick exit still leaves', async ({ page }) => {
      await stubNeutralSite(page);
      await page.goto(path);
      const main = page.locator('main');
      for (const paragraph of paragraphs) {
        await expect(main.getByText(paragraph.slice(0, 60)).first()).toBeAttached();
      }
      for (const id of ['story', 'hidden', 'numbers', 'root', 'safe-place']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await expect(page.locator(`#${id} h2`)).toBeVisible();
      }
      await page.getByRole('link', { name: 'Leave this page' }).click();
      await expect(page).toHaveURL(NEUTRAL);
    });
  });
});

test.describe('Trafficking', () => {
  const path = `/causes/${TR.slug}`;
  const paragraphs = TR.body.flatMap((s) => s.paragraphs);
  const sentences = paragraphs.flatMap((p) => p.split(/(?<=[.!?])\s+(?=[A-Z])/));
  const squash = (t: string) => t.replace(/\s+/g, ' ').trim();

  /** The text a screen reader reads in <main>, in order: hidden and aria-hidden parts left out. */
  const readText = (page: Page) =>
    page.evaluate(() => {
      const main = document.querySelector('main')!;
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) => {
          const el = node.parentElement!;
          if (el.closest('[aria-hidden="true"], [inert]')) return NodeFilter.FILTER_REJECT;
          if (!el.checkVisibility() && !el.closest('.sr-only')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const parts: string[] = [];
      while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? '');
      return parts.join('');
    });

  test('both paragraphs, split across sections, read in order with no sentence repeated', async ({
    page,
  }) => {
    await open(page, path);
    await passEverySection(page);
    for (const [i, paragraph] of paragraphs.entries()) {
      const runs = page.locator(`[data-part-of="${i}"]`);
      for (const run of await runs.all()) {
        await expect(run).toBeVisible();
        await expect(run).toHaveCSS('opacity', '1');
      }
      expect(squash((await runs.allInnerTexts()).join(' '))).toBe(paragraph);
    }
    const read = squash(await readText(page));
    let at = -1;
    for (const sentence of sentences) {
      expect(read.split(sentence).length - 1, sentence).toBe(1);
      expect(read.indexOf(sentence), sentence).toBeGreaterThan(at);
      at = read.indexOf(sentence);
    }
    for (const stat of TR.stats) {
      await expect(page.locator('main [data-stat]', { hasText: stat.description! })).toBeVisible();
    }
  });

  test.describe('desktop', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('the small photo beside the text, never wider than its file', async ({ page }) => {
      await open(page, path);
      const img = page.locator('#hero [data-hero-inset] img');
      await expect(img).toBeInViewport({ ratio: 1 });
      const photo = (await img.boundingBox())!;
      expect(photo.width).toBeLessThanOrEqual(TR.image.width!);
      const title = (await page.locator('#hero h1').boundingBox())!;
      expect(title.x + title.width).toBeLessThanOrEqual(photo.x);
    });

    test('the trap holds still briefly; the warm light cools and the lines close', async ({
      page,
    }) => {
      await open(page, path);
      const track = page.locator('[data-trap-track]');
      const height = (await track.boundingBox())!.height;
      expect(height).toBeGreaterThan(900 * 1.4);
      expect(height).toBeLessThan(900 * 2.2);
      await expect(page.locator('[data-thread]')).toHaveCount(3);
      // Scroll to the end of the hold: cooled, the grid drawn.
      await track.evaluate((el) =>
        window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight),
      );
      await expect(page.locator('[data-glow="warm"]')).toHaveCSS('opacity', '0');
      await expect(page.locator('[data-glow="cool"]')).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-grid-line]').first()).toBeAttached();
      // Only one sticky part on the page.
      const sticky = await page
        .locator('main *')
        .evaluateAll(
          (els) => els.filter((el) => getComputedStyle(el).position === 'sticky').length,
        );
      expect(sticky).toBe(1);
    });

    test('keyboard: a condition lights its line and its word', async ({ page }) => {
      await open(page, path);
      await page.locator('#why').scrollIntoViewIfNeeded();
      const point = page.locator('#why button[data-why-point="3"]');
      await point.focus();
      await expect(page.locator('[data-why-word="3"]')).toHaveAttribute('data-active', '');
      await expect(page.locator('[data-why-link="3"]')).toHaveAttribute('data-active', '');
      await page.keyboard.press('Enter');
      await expect(point).toHaveAttribute('aria-pressed', 'true');
      const outline = await point.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline).toBe('solid');
    });
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    test('the photo small above the title; the trap a vertical sequence, nothing pinned', async ({
      page,
    }) => {
      await open(page, path);
      const photo = (await page.locator('#hero [data-hero-inset] img').boundingBox())!;
      const title = (await page.locator('#hero h1').boundingBox())!;
      expect(photo.y + photo.height).toBeLessThanOrEqual(title.y);
      expect(photo.width).toBeLessThanOrEqual(TR.image.width!);
      const sticky = await page
        .locator('main *')
        .evaluateAll(
          (els) => els.filter((el) => getComputedStyle(el).position === 'sticky').length,
        );
      expect(sticky).toBe(0);
      await expect(page.locator('[data-thread]')).toHaveCount(0);
      const sentence = (await page.locator('[data-trap-lead]').boundingBox())!;
      const promise = (await page.locator('[data-destination]').boundingBox())!;
      expect(promise.y).toBeGreaterThan(sentence.y + sentence.height);
    });

    test('tapping a condition lights its word; tapping again lets it go', async ({ page }) => {
      await open(page, path);
      const point = page.locator('#why button[data-why-point="0"]');
      await point.scrollIntoViewIfNeeded();
      await point.tap();
      await expect(point).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('[data-why-word="0"]')).toHaveAttribute('data-active', '');
      await point.tap();
      await expect(point).toHaveAttribute('aria-pressed', 'false');
    });
  });

  test('how victims are controlled is plain and still', async ({ page }) => {
    await open(page, path);
    const p = page.locator('#control p');
    await p.scrollIntoViewIfNeeded();
    await expect(p).toHaveCSS('opacity', '1');
    await expect(p).toHaveCSS('transform', 'none');
    await expect(page.locator('#control svg, #control img, #control strong')).toHaveCount(0);
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    test('the finished page straight away', async ({ page }) => {
      await open(page, path);
      await page.locator('#trap').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-thread]')).toHaveCount(3);
      await expect(page.locator('[data-thread]').first()).toHaveCSS('stroke-dasharray', 'none');
      await expect(page.locator('[data-glow="cool"]')).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-glow="warm"]')).toHaveCSS('opacity', '0');
      await page.locator('#numbers').scrollIntoViewIfNeeded();
      await expect(page.locator('#numbers [data-dot-lit]')).toHaveCount(130);
      await page.locator('#way-out').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-open-petal]').first()).toHaveCSS('stroke-dasharray', 'none');
      await expect(page.locator('#story [data-emphasis]').first()).toHaveCSS(
        'background-size',
        '100% 100%',
      );
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('everything is there and readable', async ({ page }) => {
      await page.goto(path);
      for (const sentence of sentences) {
        await expect(page.locator('main').getByText(sentence.slice(0, 50)).first()).toBeAttached();
      }
      await expect(page.locator('#why button')).toHaveCount(0);
      await expect(page.locator('[data-dot]')).toHaveCount(200);
      for (const id of ['story', 'trap', 'control', 'why', 'numbers', 'way-out']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await expect(page.locator(`#${id} h2`)).toBeVisible();
      }
    });
  });
});

test.describe('Child Marriage', () => {
  const path = `/causes/${CM.slug}`;
  const paragraphs = CM.body.flatMap((s) => s.paragraphs);
  const sentences = paragraphs.flatMap((p) => p.split(/(?<=[.!?])\s+(?=[A-Z])/));
  const squash = (t: string) => t.replace(/\s+/g, ' ').trim();
  /** Each edge of the age line: [age, girls meet the minimum, boys meet it]. */
  const EDGES = [
    [10, false, false],
    [17, false, false],
    [18, true, false],
    [20, true, false],
    [21, true, true],
    [25, true, true],
  ] as const;

  const stickyCount = (page: Page) =>
    page
      .locator('main *')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).position === 'sticky').length);

  async function expectAge(page: Page, age: number, girls: boolean, boys: boolean) {
    const input = page.locator('[data-age-input]');
    await expect(input).toHaveValue(String(age));
    await expect(page.locator('[data-age-value]')).toContainText(String(age));
    const girlsLabel = page.locator('[data-age-status] [data-who="girls"]');
    const boysLabel = page.locator('[data-age-status] [data-who="boys"]');
    await expect(girlsLabel).toContainText(girls ? 'Meets' : 'Below');
    await expect(boysLabel).toContainText(boys ? 'Meets' : 'Below');
    const text = await input.getAttribute('aria-valuetext');
    expect(text).toMatch(new RegExp(`^${age} years: `));
    if (girls && boys) expect(text).toContain('meets the legal minimum for girls and for boys');
    else if (girls) expect(text).toContain('meets the legal minimum for girls, below it for boys');
    else expect(text).toContain('below the legal minimum for girls and for boys');
    const open = Number(await page.locator('#age-line [data-bloom]').getAttribute('data-open'));
    if (boys) expect(open).toBe(12);
    else expect(open).toBeLessThan(12);
  }

  test('every paragraph and statistic, in order, no sentence repeated', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    for (const [i, paragraph] of paragraphs.entries()) {
      const runs = page.locator(`[data-part-of="${i}"]`);
      for (const run of await runs.all()) {
        await expect(run).toBeVisible();
        await expect(run).toHaveCSS('opacity', '1');
      }
      expect(squash((await runs.allInnerTexts()).join(' '))).toBe(paragraph);
    }
    const main = squash(await page.locator('main').innerText());
    let at = -1;
    for (const sentence of sentences) {
      expect(main.split(sentence).length - 1, sentence).toBe(1);
      expect(main.indexOf(sentence), sentence).toBeGreaterThan(at);
      at = main.indexOf(sentence);
    }
    for (const stat of CM.stats) {
      await expect(page.locator('main [data-stat]', { hasText: stat.description! })).toBeVisible();
    }
  });

  test('keyboard: the age line at every edge, one announcement per change', async ({ page }) => {
    await open(page, path);
    const input = page.locator('[data-age-input]');
    await input.scrollIntoViewIfNeeded();
    // The whole sentence is there without touching the control, which starts at 10, still.
    await expect(page.locator('[data-age-sentence]')).toHaveText(
      paragraphs[1]!.split(/(?<=\.)\s/)[0]!,
    );
    await page.waitForTimeout(1_000);
    await expectAge(page, 10, false, false);
    // Only the slider speaks: no live region repeats the change.
    await expect(
      page.locator('#age-line [aria-live], #age-line [role="status"], #age-line output'),
    ).toHaveCount(0);
    await input.focus();
    await page.keyboard.press('ArrowLeft'); // still 10: the line starts there
    expect(await input.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    for (const [age, girls, boys] of EDGES) {
      const current = Number(await input.inputValue());
      if (age === 25) await page.keyboard.press('End');
      else for (let i = current; i < age; i++) await page.keyboard.press('ArrowRight');
      await expectAge(page, age, girls, boys);
    }
    await page.keyboard.press('Home');
    await expectAge(page, 10, false, false);
  });

  test.describe('desktop', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('the whole photo beside the text, never wider than its file', async ({ page }) => {
      await open(page, path);
      const img = page.locator('#hero [data-hero-frame] img');
      await expect(img).toBeInViewport({ ratio: 1 });
      const photo = (await img.boundingBox())!;
      expect(photo.width).toBeLessThanOrEqual(CM.image.width!);
      expect(photo.width / photo.height).toBeCloseTo(CM.image.width! / CM.image.height!, 1);
      const title = (await page.locator('#hero h1').boundingBox())!;
      expect(title.x + title.width).toBeLessThanOrEqual(photo.x);
      expect(await stickyCount(page)).toBe(0);
    });
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    test('touch: tapping along the line sets each edge; nothing pinned', async ({ page }) => {
      await open(page, path);
      const photo = (await page.locator('#hero [data-hero-frame] img').boundingBox())!;
      const title = (await page.locator('#hero h1').boundingBox())!;
      expect(photo.y + photo.height).toBeLessThanOrEqual(title.y);
      const input = page.locator('[data-age-input]');
      await input.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(800);
      const box = (await input.boundingBox())!;
      const thumb = await input.evaluate(
        (el) =>
          Number.parseFloat(
            getComputedStyle(el.closest('[data-age-line]')!).getPropertyValue('--thumb'),
          ) * 16,
      );
      for (const [age, girls, boys] of EDGES) {
        const x = box.x + thumb / 2 + ((box.width - thumb) * (age - 10)) / 15;
        await page.touchscreen.tap(x, box.y + box.height / 2);
        await expectAge(page, age, girls, boys);
      }
      expect(await stickyCount(page)).toBe(0);
      expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    });
  });

  test('no serious accessibility violations', async ({ page }) => {
    await open(page, path);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    test('the finished page straight away; the age line still works', async ({ page }) => {
      await open(page, path);
      await page.locator('#loses').scrollIntoViewIfNeeded();
      for (const shape of await page.locator('#loses [data-petal-shape]').all()) {
        await expect(shape).toHaveCSS('opacity', '1');
      }
      await page.locator('#pattern').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-pattern-line]').first()).toHaveAttribute('opacity', '0');
      await expect(page.locator('#pattern [data-petal-open]')).toHaveCount(12);
      await expect(page.locator('#numbers [data-dot-lit]')).toHaveCount(16);
      const input = page.locator('[data-age-input]');
      await input.focus();
      await page.keyboard.press('End');
      await expectAge(page, 25, true, true);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('everything is there and readable, with no control that would do nothing', async ({
      page,
    }) => {
      await page.goto(path);
      for (const sentence of sentences) {
        await expect(page.locator('main').getByText(sentence.slice(0, 50)).first()).toBeAttached();
      }
      await expect(page.locator('#age-line input')).toHaveCount(0);
      await expect(page.locator('#age-line')).toContainText('18: legal minimum for girls');
      await expect(page.locator('#age-line')).toContainText('21: legal minimum for boys');
      for (const id of ['story', 'age-line', 'loses', 'numbers', 'pattern']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await expect(page.locator(`#${id} h2`)).toBeVisible();
      }
    });
  });
});

test.describe('every cause page opens', () => {
  for (const cause of causes) {
    test(cause.slug, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page, `/causes/${cause.slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        cause.pageTitle ?? cause.title,
      );
      await passEverySection(page);
      await expect(page.locator('#more-causes a')).toHaveCount(2);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('no sideways scrolling', () => {
  for (const slug of [CAW.slug, ACID.slug, DV.slug, TR.slug, CM.slug]) {
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      test(`${slug} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, `/causes/${slug}`);
        await passEverySection(page);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        ).toBeLessThanOrEqual(0);
      });
    }
  }
});

test('moving between cause pages: top of the page, transition, no leaked ScrollTriggers', async ({
  page,
}) => {
  await open(page, `/causes/child-marriage`);
  await passEverySection(page);
  // 05 → 01: the navigation loops.
  const next = page.locator('#more-causes').getByRole('link', { name: /Next cause/ });
  await expect(next).toHaveAttribute('href', '/causes/crime-against-women');
  await next.click();
  await expect(page).toHaveURL('/causes/crime-against-women');
  await expect(page.locator('[data-wipe]')).toBeAttached(); // the Tricolour Wipe plays
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crimes Against Women');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
  await expect.poll(() => leakedScrollTriggers(page)).toBe(0);
  // The progress bar starts again from zero (the old page stays mounted but hidden).
  await expect
    .poll(() =>
      page.evaluate(() => {
        const bar = [...document.querySelectorAll('[data-cause-progress]')].find((el) =>
          el.closest('[data-cause-page]')?.checkVisibility(),
        );
        return bar ? new DOMMatrix(getComputedStyle(bar).transform).a : -1;
      }),
    )
    .toBeLessThan(0.05);
});

test.describe('the journey through the causes', () => {
  test('homepage card → every cause in turn → back, back → homepage causes', async ({ page }) => {
    await open(page, '/?lowend=1');
    const first = causes[0]!;
    await page
      .locator('#causes')
      .getByRole('link', { name: new RegExp(first.title, 'i') })
      .first()
      .click();
    await expect(page).toHaveURL(`/causes/${first.slug}`);

    // Next cause, five times: round the loop and back to the first page.
    const visited = [first.slug];
    for (let i = 1; i <= causes.length; i++) {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const next = page.locator('#more-causes').getByRole('link', { name: /Next cause/ });
      await next.click();
      const cause = causes[i % causes.length]!;
      await expect(page).toHaveURL(`/causes/${cause.slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        cause.pageTitle ?? cause.title,
      );
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
      await expect.poll(() => leakedScrollTriggers(page)).toBe(0);
      visited.push(cause.slug);
    }

    // Back returns to the previous cause page.
    await page.goBack();
    await expect(page).toHaveURL(`/causes/${visited.at(-2)}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => leakedScrollTriggers(page)).toBe(0);

    // The breadcrumb's Causes link goes to the homepage causes.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page
      .getByRole('navigation', { name: /breadcrumb/i })
      .getByRole('link', { name: 'Causes' })
      .click();
    await expect(page).toHaveURL('/#causes');
    await expect(page.locator('#causes')).toBeInViewport();
  });

  test('back restores the scroll position of the previous cause page', async ({ page }) => {
    await open(page, `/causes/${CAW.slug}`);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(300);
    await page
      .locator('#more-causes')
      .getByRole('link', { name: /Next cause/ })
      .click();
    await expect(page).toHaveURL(`/causes/${ACID.slug}`);
    await page.goBack();
    await expect(page).toHaveURL(`/causes/${CAW.slug}`);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800);
  });

  test('the header menu opens a cause page', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Causes' }).click();
    await page
      .locator('header')
      .getByRole('link', { name: /Trafficking/ })
      .click();
    await expect(page).toHaveURL(`/causes/${TR.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TR.pageTitle ?? TR.title);
  });

  test('search results open a cause page', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox', { name: 'Search' });
    await input.fill('child marriage');
    await expect(page.getByRole('option').first()).toContainText('Child Marriage');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`/causes/${CM.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(CM.pageTitle ?? CM.title);
  });
});

test.describe('old addresses move permanently to the new pages', () => {
  for (const cause of causes) {
    test(`${cause.legacyPath} → /causes/${cause.slug}`, async ({ request }) => {
      const response = await request.get(cause.legacyPath!, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(new URL(response.headers().location!, 'http://x').pathname).toBe(
        `/causes/${cause.slug}`,
      );
    });
  }
});

test.describe('search engines', () => {
  for (const cause of causes) {
    test(`${cause.slug}: BreadcrumbList Home › Causes › page`, async ({ request }) => {
      const html = await (await request.get(`/causes/${cause.slug}`)).text();
      const blocks = [
        ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      ].map(
        (m) =>
          JSON.parse(m[1]!) as {
            '@type'?: string;
            itemListElement?: { name: string; item?: string; position: number }[];
          },
      );
      const list = blocks.find((b) => b['@type'] === 'BreadcrumbList');
      expect(list).toBeTruthy();
      const items = list!.itemListElement!;
      expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
      expect(items[0]!.name).toBe('Home');
      expect(items[1]!.name).toBe('Causes');
      expect(items[2]!.item).toMatch(new RegExp(`/causes/${cause.slug}$`));
      // The share image (the site's own) and a canonical address.
      expect(html).toMatch(/<meta property="og:image" content="[^"]*\/opengraph-image/);
      expect(html).toMatch(new RegExp(`<link rel="canonical" href="[^"]*/causes/${cause.slug}"`));
    });
  }

  test('an unknown cause shows the not-found page, hidden from search engines', async ({
    page,
  }) => {
    await open(page, '/causes/not-a-cause');
    await expect(page.getByText(/could not be found/i).first()).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: /Crimes Against Women/ })).toHaveCount(
      0,
    );
  });
});
