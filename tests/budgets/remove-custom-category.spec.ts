import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('remove a custom category and verify built-in categories cannot be removed', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  // Open the Manage Budgets panel and add a custom category
  await page.getByRole('button', { name: /Manage Budgets/ }).click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Travel Snacks');
  await page.getByRole('button', { name: 'Add' }).click();

  // Verify the custom category exists in budget rows
  const customBudgetRow = page.locator('.budget-row', { hasText: 'Travel Snacks' });
  await expect(customBudgetRow).toBeVisible();

  // Step 1: Verify built-in categories do not have a remove button
  const accommodationRow = page.locator('.budget-editor-row', { hasText: 'Accommodation' });
  await expect(accommodationRow.locator('.remove-cat-button')).toHaveCount(0);

  // Step 2: Remove the custom category
  const customEditorRow = page.locator('.budget-editor-row', { hasText: 'Travel Snacks' });
  await customEditorRow.locator('.remove-cat-button').click();

  // Expectation: Custom category disappears from settings panel and budget rows
  await expect(customEditorRow).toBeHidden();
  await expect(customBudgetRow).toBeHidden();
});
