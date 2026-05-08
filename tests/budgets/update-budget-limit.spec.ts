import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('update a category budget limit via the manage budgets panel', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  // Step 1: Open the Manage Budgets panel
  await page.getByRole('button', { name: /Manage Budgets/ }).click();

  // Expectation: Panel opens with "Hide Settings" and editable inputs
  await expect(page.getByRole('button', { name: 'Hide Settings' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Category Budget Limits' })).toBeVisible();

  // Step 2: Change the Transportation limit to 750
  const transportRow = page.locator('.budget-editor-row', { hasText: 'Transportation' });
  const limitInput = transportRow.getByRole('spinbutton');
  await limitInput.fill('750');

  // Expectation: The budget display row reflects the updated limit
  const budgetRow = page.locator('.budget-row', { hasText: 'Transportation' });
  await expect(budgetRow).toContainText('$750.00');

  // Step 3: Collapse the panel
  await page.getByRole('button', { name: 'Hide Settings' }).click();

  // Expectation: Panel hidden, toggle reverts to "Manage Budgets"
  await expect(page.getByRole('heading', { name: 'Category Budget Limits' })).toBeHidden();
  await expect(page.getByRole('button', { name: /Manage Budgets/ })).toBeVisible();
});
