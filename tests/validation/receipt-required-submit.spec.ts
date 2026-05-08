import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('submitting without a required receipt shows validation error', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Step 1: Fill report with amount >= $50 (receipt threshold)
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Receipt Required Test');
  await page.locator('select').first().selectOption('Transportation');
  await page.getByRole('spinbutton').first().fill('75');

  // Expectation: Receipt requirement label indicates receipt is required
  await expect(page.getByText('Receipt required (item ≥ $50)')).toBeVisible();

  // Step 2: Submit without uploading a receipt
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Expectation: Validation error dialog blocks submission
  await expect(page.getByRole('heading', { name: 'Receipt Required' })).toBeVisible();
  await expect(page.getByText('Missing required receipts')).toBeVisible();
  await expect(page.getByText('Item 1 requires receipt (amount ≥ $50)')).toBeVisible();

  // User remains on the form
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page).toHaveURL(/.*new-expense/);
});
