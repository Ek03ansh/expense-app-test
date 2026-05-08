import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('spending insights page displays analytics', async ({ page }) => {
  await signIn(page);

  // Navigate to insights
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  // Verify main heading
  await expect(page.getByRole('heading', { name: /Spending Insights/i })).toBeVisible();

  // Verify summary statistics section
  await expect(page.getByRole('heading', { name: 'Summary Statistics' })).toBeVisible();
  await expect(page.getByText('Total Reports')).toBeVisible();
  await expect(page.getByText('Total Spent')).toBeVisible();
  await expect(page.getByText('Avg Per Report')).toBeVisible();

  // Verify charts sections exist
  await expect(page.getByRole('heading', { name: 'Spending by Category' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Spending Over Time' })).toBeVisible();

  // Verify recent activity section
  await expect(page.getByRole('heading', { name: 'Recent Activity' })).toBeVisible();

  // Navigate back to dashboard
  await page.getByRole('link', { name: '← Back to Dashboard' }).click();
  await expect(page).toHaveURL(/.*dashboard/);
});
