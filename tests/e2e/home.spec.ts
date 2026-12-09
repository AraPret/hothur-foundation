import { expect, test } from '@playwright/test';

test('home page loads with the foundation title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Hothur Foundation/);
  await expect(page.getByRole('main')).toBeVisible();
});
