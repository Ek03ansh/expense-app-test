import { test, expect } from '@playwright/test';

test('clear all data wipes storage after confirmation', async ({ page }) => {
  // Ensure seed data exists
  await page.goto('/dashboard');
  await page.goto('/admin');

  // Verify non-zero starting count
  const reportCount = page.locator('.stat-card').filter({ hasText: 'Expense Reports' }).locator('.stat-value');
  await expect(reportCount).not.toHaveText('0');

  // Step 1: Click "Clear All Data"
  await page.getByRole('button', { name: 'Clear All Data' }).click();

  // Expectation: Confirmation dialog appears
  await expect(page.getByRole('heading', { name: 'Confirm Data Reset' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete All Data' })).toBeVisible();

  // Step 2: Confirm deletion
  await page.getByRole('button', { name: 'Delete All Data' }).click();

  // Expectation: Toast appears and count drops to 0
  await expect(page.getByText('permanently deleted')).toBeVisible();
  await expect(reportCount).toHaveText('0');
});
