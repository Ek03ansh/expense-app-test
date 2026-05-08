import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('create and save a draft expense report', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill report title
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Test Draft Report');

  // Fill first item
  await page.locator('select').first().selectOption('Transportation');
  await page.getByRole('spinbutton').first().fill('25.50');

  // Save as draft
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Verify redirect to dashboard and draft is listed
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Test Draft Report' })).toBeVisible();
});
