import { test, expect } from '@playwright/test';

test('sign in with demo credentials', async ({ page }) => {
  await page.goto('/signin');

  // Use the demo credentials auto-fill button
  await page.getByRole('button', { name: 'Use Demo Credentials' }).click();

  // Verify fields are populated
  await expect(page.getByRole('textbox', { name: 'Email:' })).toHaveValue('demo@company.com');
  await expect(page.getByRole('textbox', { name: 'Password:' })).toHaveValue('demo123');

  // Submit
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Verify redirect to dashboard
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Expense Reports Dashboard' })).toBeVisible();
  await expect(page.getByText('Demo Employee')).toBeVisible();
});
