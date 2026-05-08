import { test, expect } from '@playwright/test';

test('sign in with invalid credentials shows error', async ({ page }) => {
  await page.goto('/signin');

  // Enter invalid credentials
  await page.getByRole('textbox', { name: 'Email:' }).fill('wrong@email.com');
  await page.getByRole('textbox', { name: 'Password:' }).fill('wrongpass');
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Should stay on sign-in page with an error message
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByText(/invalid/i)).toBeVisible();
});
