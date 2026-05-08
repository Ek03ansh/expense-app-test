import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('create and submit an expense report', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill report title and description
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Submitted Test Report');
  await page.getByRole('textbox', { name: 'Overall Description:' }).fill('Test submission');

  // Fill first item fields
  await page.locator('select').first().selectOption('Meals & Entertainment');
  await page.getByRole('spinbutton').first().fill('35.00');

  // Submit the report
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Verify redirect to dashboard with pending status
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Submitted Test Report' })).toBeVisible();
});
