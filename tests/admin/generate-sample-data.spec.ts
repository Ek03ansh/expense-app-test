import { test, expect } from '@playwright/test';

test('generate sample data populates expense reports', async ({ page }) => {
  await page.goto('/admin');

  const reportCount = page.locator('.stat-card').filter({ hasText: 'Expense Reports' }).locator('.stat-value');

  // Step 1: Clear all data first to start from a known state
  await page.getByRole('button', { name: 'Clear All Data' }).click();
  await page.getByRole('button', { name: 'Delete All Data' }).click();
  await expect(reportCount).toHaveText('0');

  // Step 2: Generate sample data
  await page.getByRole('button', { name: 'Generate Sample Data' }).click();

  // Expectation: Success toast and non-zero report count
  await expect(page.getByText('sample expense reports')).toBeVisible();
  await expect(reportCount).not.toHaveText('0');
});
