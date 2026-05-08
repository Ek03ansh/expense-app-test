import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('budget row transitions from green to yellow to red as spending increases', async ({ page }) => {
  await signIn(page);

  // Step 1: Lower the "Other" budget limit to $20 via Manage Budgets
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  await page.getByRole('button', { name: /Manage Budgets/ }).click();
  const otherEditorRow = page.locator('.budget-editor-row', { hasText: 'Other' });
  await otherEditorRow.getByRole('spinbutton').fill('20');

  // Expectation: Other budget row shows $0.00 / $20.00 with green indicator
  const otherBudgetRow = page.locator('.budget-row', { hasText: 'Other' });
  await expect(otherBudgetRow).toContainText('$0.00');
  await expect(otherBudgetRow).toContainText('$20.00');
  await expect(otherBudgetRow).toContainText('🟢');

  // Step 2: Submit expense with "Other" category, amount $17 (85% of $20)
  await page.getByRole('link', { name: 'Back to Dashboard' }).click();
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Budget Warning Test');
  await page.getByLabel('Category: *').selectOption('Other');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('17');
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Expectation: Redirected to dashboard
  await expect(page).toHaveURL(/.*dashboard/);

  // Step 3: Navigate to Insights — Other should show warning (🟡)
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  await expect(otherBudgetRow).toContainText('$17.00');
  await expect(otherBudgetRow).toContainText('$20.00');
  await expect(otherBudgetRow).toContainText('🟡');

  // Step 4: Submit another expense with "Other" category, amount $5
  await page.getByRole('link', { name: 'Back to Dashboard' }).click();
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Budget Over Test');
  await page.getByLabel('Category: *').selectOption('Other');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('5');
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Expectation: Redirected to dashboard
  await expect(page).toHaveURL(/.*dashboard/);

  // Step 5: Navigate to Insights — Other should show over-budget (🔴)
  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/.*insights/);

  await expect(otherBudgetRow).toContainText('$22.00');
  await expect(otherBudgetRow).toContainText('$20.00');
  await expect(otherBudgetRow).toContainText('🔴');
});
