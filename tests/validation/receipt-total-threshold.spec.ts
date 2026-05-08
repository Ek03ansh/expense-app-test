import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('receipt required when report total reaches $500 threshold', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill report title
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Total Threshold Test');

  // Step 1: Add multiple items below $50 each that sum to >= $500
  // Item 1: $45
  await page.getByLabel('Category: *').selectOption('Office Supplies');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('45');
  await page.getByRole('button', { name: 'Done' }).click();

  // Add items 2-12 ($45 each, running total: $540 after 12 items)
  for (let i = 2; i <= 12; i++) {
    await page.getByRole('button', { name: '+ Add Item' }).click();
    await page.getByLabel('Category: *').selectOption('Office Supplies');
    await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('45');
    await page.getByRole('button', { name: 'Done' }).click();
  }

  // Verify total is >= $500
  await expect(page.getByText('Total: $540.00')).toBeVisible();

  // Step 2: Submit without uploading any receipts
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Expectation: Validation error dialog blocks submission
  await expect(page.getByText('Receipt Required')).toBeVisible();
  await expect(page.getByText('Missing required receipts')).toBeVisible();
  await expect(page.getByText('total ≥ $500')).toBeVisible();

  // User remains on the form
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page).toHaveURL(/.*new-expense/);
});
