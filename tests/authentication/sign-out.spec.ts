import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('sign out redirects to sign-in page', async ({ page }) => {
  await signIn(page);

  // Click Sign Out
  await page.getByRole('button', { name: 'Sign Out' }).click();

  // Verify redirect to sign-in page
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});
