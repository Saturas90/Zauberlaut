import { expect, test } from '@playwright/test';

test('das Startbild erscheint', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Zauberlaut' })).toBeVisible();
});
