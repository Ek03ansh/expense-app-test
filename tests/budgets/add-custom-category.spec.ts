import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('add a custom category and verify it appears in budget rows and expense form', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  // Open the Manage Budgets panel
  await page.getByRole('button', { name: /Manage Budgets/ }).click();
  await expect(page.getByRole('heading', { name: 'Add Custom Category' })).toBeVisible();

  // Step 1: Add a custom category "Team Events" with limit $400
  await page.getByRole('textbox', { name: 'Category name' }).fill('Team Events');
  await page.locator('.add-category-form').getByRole('spinbutton').fill('400');
  await page.getByRole('button', { name: 'Add' }).click();

  // Expectation: New row appears in budget display with correct values
  const budgetRow = page.locator('.budget-row', { hasText: 'Team Events' });
  await expect(budgetRow).toBeVisible();
  await expect(budgetRow).toContainText('$0.00 / $400.00');
  await expect(budgetRow).toContainText('🟢');

  // Expectation: Custom category has a remove button in the settings panel
  const editorRow = page.locator('.budget-editor-row', { hasText: 'Team Events' });
  await expect(editorRow.locator('.remove-cat-button')).toBeVisible();

  // Step 2: Navigate to the New Expense form
  await page.getByRole('link', { name: '← Back to Dashboard' }).click();
  await expect(page).toHaveURL(/.*dashboard/);
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Expectation: Category dropdown includes "Team Events"
  const categorySelect = page.locator('select').first();
  await expect(categorySelect.locator('option', { hasText: 'Team Events' })).toBeAttached();
});
