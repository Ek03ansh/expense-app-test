import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('dashboard displays expense reports with correct statuses', async ({ page }) => {
  await signIn(page);

  // Verify dashboard heading
  await expect(page.getByRole('heading', { name: 'Your Expense Reports' })).toBeVisible();

  // Verify the "New Expense Report" link is present
  await expect(page.getByRole('link', { name: 'New Expense Report' })).toBeVisible();

  // Verify expense cards are present (sample data includes multiple reports)
  const cards = page.locator('h3');
  await expect(cards).not.toHaveCount(0);

  // Verify at least one report with each status type exists in sample data
  await expect(page.getByText('DRAFT').first()).toBeVisible();
  await expect(page.getByText('APPROVED').first()).toBeVisible();
});
