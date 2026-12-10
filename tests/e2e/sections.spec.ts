import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page, query = '?lowend=1') {
  await page.addInitScript(() => localStorage.setItem('hothur:cookie-consent', 'essential'));
  await page.goto(`/${query}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
}

const causes = (page: Page) => page.locator('#causes');
const pinned = (page: Page) => page.locator('[data-pinned]');
const counter = (page: Page) => causes(page).getByText(/^0\d — 05$/);

/** Document position where the causes row gets pinned. */
const pinStart = (page: Page) =>
  page.evaluate(() => {
    const { ScrollTrigger } = (
      window as unknown as {
        __hothurMotion: { ScrollTrigger: { getAll(): { pin?: Element; start: number }[] } };
      }
    ).__hothurMotion;
    return ScrollTrigger.getAll().find((t) => t.pin)?.start ?? -1;
  });

test.describe('causes', () => {
  test('desktop: pinned, scrolls sideways and settles on each card', async ({ page }) => {
    await open(page);
    await expect(pinned(page)).toHaveCount(1);
    const start = await pinStart(page);
    await page.evaluate((y) => window.scrollTo(0, y), start);
    await expect(counter(page)).toHaveText('01 — 05');
    await page.mouse.move(640, 400);

    // Two ordinary notches of the wheel reach the next card, and it stays there.
    for (const expected of ['02', '03', '04', '05']) {
      await page.mouse.wheel(0, 100);
      await page.mouse.wheel(0, 100);
      await expect(counter(page)).toHaveText(`${expected} — 05`);
      await page.waitForTimeout(1_800);
      await expect(counter(page)).toHaveText(`${expected} — 05`);
      const top = (await pinned(page).boundingBox())?.y ?? -1;
      expect(Math.abs(top)).toBeLessThan(2); // still pinned
    }
    await expect(causes(page).getByRole('article', { name: 'Child Marriage' })).toBeInViewport({
      ratio: 0.95,
    });
  });

  test('desktop: tabbing to a card brings it on screen', async ({ page }) => {
    await open(page);
    const start = await pinStart(page);
    await page.evaluate((y) => window.scrollTo(0, y), start);
    await causes(page).getByRole('link').first().focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    await expect(causes(page).getByRole('link', { name: /Child Marriage/ })).toBeFocused();
    await expect(causes(page).getByRole('article', { name: 'Child Marriage' })).toBeInViewport({
      ratio: 0.95,
    });
  });

  test('statistics, sources and links', async ({ page }) => {
    await open(page);
    const rows: [name: string, stat: string, label: string, source: string, cta: string][] = [
      [
        'Crime Against Women',
        '1 in 3',
        'physical or sexual violence',
        'UN data report',
        'Learn More',
      ],
      ['Acid Attack', '228', 'only ONE conviction', 'Hothur Foundation', 'Support Us'],
      ['Domestic Violence', '92%', 'Covid-19 pandemic', 'Hothur Foundation', 'Act Now'],
      ['Trafficking', '80%', 'of trafficking victims are female', 'Hothur Foundation', 'Read Now'],
      [
        'Child Marriage',
        '15 lakh',
        'girls under 18 get married in India',
        'Hothur Foundation',
        'Know More',
      ],
    ];
    for (const [name, stat, label, source, cta] of rows) {
      const card = causes(page).getByRole('article', { name });
      await expect(card.locator('[data-counter] .sr-only')).toHaveText(stat);
      await expect(card).toContainText(label);
      await expect(card).toContainText(`Source: ${source}`);
      const slug = name.toLowerCase().replaceAll(' ', '-');
      await expect(card.getByRole('link', { name: cta })).toHaveAttribute(
        'href',
        `/causes/${slug}`,
      );
    }
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    test('native swipeable row, no pinning', async ({ page }) => {
      await open(page);
      await expect(pinned(page)).toHaveCount(0);
      const row = causes(page).locator('.overflow-x-auto');
      await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
      await expect(counter(page)).toHaveText('05 — 05');
      // The page itself must not scroll sideways.
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('native row, no pinning', async ({ page }) => {
      await open(page);
      await expect(pinned(page)).toHaveCount(0);
    });
  });
});

test('initiatives: three cards with their original links', async ({ page }) => {
  await open(page);
  const section = page.locator('#initiatives');
  for (const [name, cta, slug] of [
    ['#HothurEmpowers', 'Know More', 'hothur-empowers'],
    ['#HothurNutriMeals', 'Read More', 'hothur-nutrimeals'],
    ['#HothurWarriors', 'View More', 'hothur-warriors'],
  ] as const) {
    const link = section.getByRole('article', { name }).getByRole('link', { name: cta });
    await expect(link).toHaveAttribute('href', `/initiatives/${slug}`);
  }
});

test.describe('reach', () => {
  const offices = async (page: Page) => {
    const list = page.getByRole('list', { name: 'Our offices' });
    await expect(list.getByRole('listitem')).toHaveCount(3);
    await expect(list).toContainText('Batra Chambers');
  };

  test('low-end: static flower and map, no canvas', async ({ page }) => {
    await open(page);
    await offices(page);
    await page.getByRole('list', { name: 'Our offices' }).scrollIntoViewIfNeeded();
    for (const city of ['Bengaluru', 'Bellary', 'Hospet', 'New Delhi', 'Mumbai', 'Milan']) {
      await expect(
        page.locator('.reach-stage').getByText(city, { exact: false }).first(),
      ).toBeVisible();
    }
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('WebGL: scroll drives the flower into the map', async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, '?lowend=0');
    const section = page.locator('#reach');
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('canvas')).toBeVisible({ timeout: 20_000 });
    await offices(page);
    const pins = () => section.evaluate((el) => Number(el.style.getPropertyValue('--pins')));
    expect(await pins()).toBe(0);
    await section.evaluate((el) =>
      window.scrollTo(0, (el as HTMLElement).offsetTop + el.clientHeight),
    );
    await expect.poll(pins, { timeout: 15_000 }).toBe(1);
    await expect(section.getByText('New Delhi').last()).toBeVisible();
  });
});

test('home page: no serious accessibility violations, top to bottom', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page);
  // Pass every section so its reveal has played.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForTimeout(2_000);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
  ).toEqual([]);
});
