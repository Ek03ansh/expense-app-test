import { test, expect } from '@playwright/test';

test('admin page is accessible without signing in', async ({ page }) => {
  // Step 1: Navigate directly to /admin without signing in
  await page.goto('/admin');

  // Expectation: Admin page loads (no redirect to /signin)
  await expect(page.getByRole('heading', { name: 'System Administration' })).toBeVisible();
  await expect(page).toHaveURL(/.*admin/);
});
