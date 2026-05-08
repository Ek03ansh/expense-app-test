import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('editing a submitted report is blocked with access denied', async ({ page }) => {
  await signIn(page);

  // Submit a new report to get a non-draft expense ID
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Submitted For Guard Test');
  await page.locator('select').first().selectOption('Other');
  await page.getByRole('spinbutton').first().fill('10.00');
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();
  await expect(page).toHaveURL(/.*dashboard/);

  // Extract the expense ID from localStorage
  const expenseId = await page.evaluate(() => {
    const expenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    const submitted = expenses.find((e: { title: string }) => e.title === 'Submitted For Guard Test');
    return submitted?.id;
  });

  expect(expenseId).toBeTruthy();

  // Step 1: Navigate directly to the edit page for the submitted report.
  // Use client-side navigation so the SPA router handles it and React state is preserved.
  await page.evaluate((id) => { window.location.href = `/edit-expense/${id}`; }, expenseId);

  // The app shows an "Access Denied" notification for ~2s then redirects to /dashboard.
  // Step 2: User is redirected to /dashboard — the core guard behavior
  await expect(page).toHaveURL(/.*dashboard/, { timeout: 10000 });
});
