import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('budget vs actual section shows all default categories with current month', async ({ page }) => {
  await signIn(page);

  // Step 1: Navigate to the Insights page
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  // Expectation: Heading includes current month and year
  const now = new Date();
  const monthYear = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  await expect(
    page.getByRole('heading', { name: /Budget vs\. Actual/ })
  ).toContainText(monthYear);

  // Step 2: Observe the budget rows
  // Expectation: All 6 default categories are listed with $0.00 spend and 🟢 indicators
  const defaultCategories = [
    'Accommodation',
    'Transportation',
    'Meals & Entertainment',
    'Office Supplies',
    'Conference/Training',
    'Other',
  ];

  for (const category of defaultCategories) {
    const row = page.locator('.budget-row', { hasText: category });
    await expect(row).toBeVisible();
    await expect(row).toContainText('$0.00');
    await expect(row).toContainText('🟢');
  }
});
