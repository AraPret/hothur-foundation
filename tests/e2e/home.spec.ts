import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page, query = '?lowend=1') {
  await page.addInitScript(() => localStorage.setItem('hothur:cookie-consent', 'essential'));
  await page.goto(`/${query}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 8_000 });
}

/** Scrolls the whole page, so that every section has laid out and revealed itself. */
async function passEverySection(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  await page.waitForTimeout(1_500);
}

test('sections appear in the agreed order', async ({ page }) => {
  await open(page);
  const ids = await page.locator('main section[id]').evaluateAll((all) => all.map((el) => el.id));
  expect(ids).toEqual([
    'hero',
    'impact',
    // Who we are and Leadership are on the About page (/about).
    'causes',
    'initiatives',
    'reach',
    'programmes',
    // Ara Lumière has its own page (/ara-lumiere).
    'recognition',
    'associates',
    'donate',
  ]);
});

test('nothing unfinished is published', async ({ page }) => {
  await open(page);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/TODO|lorem ipsum|placeholder|development only/i);
  await expect(page.locator('#voices')).toHaveCount(0); // no testimonials yet
});

test('headings: one h1, and no skipped levels', async ({ page }) => {
  await open(page);
  const levels = await page
    .locator('h1, h2, h3, h4, h5, h6')
    .evaluateAll((all) => all.map((el) => Number(el.tagName[1])));
  expect(levels.filter((level) => level === 1)).toHaveLength(1);
  levels.forEach((level, i) => {
    const before = levels[i - 1] ?? 1;
    expect(level - before, `heading ${i + 1}`).toBeLessThanOrEqual(1);
  });
});

test('search engine and sharing data', async ({ page, request }) => {
  await open(page);
  await expect(page).toHaveTitle('Hothur Foundation — Every Hand Lifts a Life');
  const meta = (selector: string) => page.locator(`head ${selector}`).getAttribute('content');
  expect((await meta('meta[name="description"]'))?.length).toBeLessThanOrEqual(155);
  expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  const image = new URL((await meta('meta[property="og:image"]')) ?? '');
  const response = await request.get(image.pathname + image.search);
  expect(response.headers()['content-type']).toBe('image/png');
  await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);

  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const [ngo, website] = JSON.parse(json ?? '{}')['@graph'];
  expect(ngo).toMatchObject({
    '@type': 'NGO',
    name: 'Hothur Foundation',
    foundingDate: '2011',
    email: 'contact@hothurfoundation.com',
  });
  expect(ngo.address.postalCode).toBe('560052');
  expect(ngo.location).toHaveLength(2);
  expect(ngo.sameAs).toHaveLength(4);
  expect(website['@type']).toBe('WebSite');

  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /design-system');
  expect((await request.get('/sitemap.xml')).ok()).toBe(true);
});

test('/?q= opens the search, as promised to search engines', async ({ page }) => {
  await open(page, '?lowend=1&q=akkayamma');
  await expect(page.getByRole('option')).toHaveCount(1);
});

test('donate: the amount, and only the amount, goes in the URL', async ({ page }) => {
  await open(page);
  const section = page.locator('#donate');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('radio', { name: 'Custom' }).check();
  const input = section.getByRole('spinbutton');
  await input.fill('0');
  await section.getByRole('button', { name: 'Donate now' }).click();
  await expect(page).toHaveURL(/\?lowend=1$/); // refused
  await input.fill('750');
  await section.getByRole('button', { name: 'Donate now' }).click();
  await expect(page).toHaveURL(/\/get-involved\/donate\?amount=750$/);
});

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`${width}px wide: nothing scrolls sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    await passEverySection(page);
    const { scrollWidth, clientWidth } = await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      return { scrollWidth, clientWidth };
    });
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    // Even when something tries: overflow hidden by an ancestor must not be reachable either.
    await page.evaluate(() => window.scrollTo(500, 0));
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
}

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  test(`no serious accessibility violations, top to bottom (${name})`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    await open(page);
    await passEverySection(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
    ).toEqual([]);
  });
}
