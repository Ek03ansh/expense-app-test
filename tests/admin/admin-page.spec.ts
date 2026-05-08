import { test, expect } from '@playwright/test';

test('admin page shows data statistics and navigates back to dashboard', async ({ page }) => {
  // Sign in first so "Back to App" link can reach dashboard
  await page.goto('/signin');
  await page.getByRole('button', { name: 'Use Demo Credentials' }).click();
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('**/dashboard');

  // Step 1: Navigate to /admin
  await page.goto('/admin');

  // Expectation: Page renders heading, warning banner, and non-zero expense report count
  await expect(page.getByRole('heading', { name: 'System Administration' })).toBeVisible();
  await expect(page.getByText('Administrative Functions - Use with Caution')).toBeVisible();
  await expect(page.getByText('Expense Reports', { exact: true })).toBeVisible();

  const reportCount = page.locator('.stat-card').filter({ hasText: 'Expense Reports' }).locator('.stat-value');
  await expect(reportCount).not.toHaveText('0');

  // Step 2: Observe System Information section
  await expect(page.getByText('/admin')).toBeVisible();
  await expect(page.getByText('expenseReports')).toBeVisible();

  // Step 3: Click "← Back to App" link
  await page.getByRole('link', { name: '← Back to App' }).click();

  // Expectation: Navigated to /dashboard
  await expect(page).toHaveURL(/.*dashboard/);
});
