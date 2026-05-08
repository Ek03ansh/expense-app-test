import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('cancel delete confirmation keeps draft intact', async ({ page }) => {
  await signIn(page);

  // Create a new draft report to use for the cancel-delete test
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Draft Cancel Delete Test');
  await page.locator('select').first().selectOption('Other');
  await page.getByRole('spinbutton').first().fill('50.00');
  await page.getByRole('button', { name: 'Save as Draft' }).click();
  await expect(page).toHaveURL(/.*dashboard/);

  // Verify the new draft appears on the dashboard
  await expect(page.getByRole('heading', { name: 'Draft Cancel Delete Test' })).toBeVisible();

  // Navigate to edit the draft
  const draftHeading = page.getByRole('heading', { name: 'Draft Cancel Delete Test' });
  const draftCard = draftHeading.locator('..');
  await draftCard.getByRole('link', { name: 'Edit' }).click();
  await expect(page).toHaveURL(/.*edit-expense\/.*/);

  // Click "Delete Draft" to open the confirmation dialog
  await page.getByRole('button', { name: 'Delete Draft' }).click();

  // Verify the confirmation dialog is visible with expected content
  await expect(page.getByRole('heading', { name: 'Delete Draft' }).last()).toBeVisible();
  await expect(page.getByText('Are you sure you want to delete this draft expense report?')).toBeVisible();

  // Click "Cancel" in the confirmation dialog to dismiss it
  await page.locator('.dialog-button-cancel').click();

  // Verify the dialog is dismissed (confirmation heading no longer visible)
  await expect(page.getByText('Are you sure you want to delete this draft expense report?')).not.toBeVisible();

  // Verify we are still on the edit page with draft data intact
  await expect(page).toHaveURL(/.*edit-expense\/.*/);
  await expect(page.getByRole('textbox', { name: 'Expense Report Title:' })).toHaveValue('Draft Cancel Delete Test');

  // Navigate back to the dashboard
  await page.getByRole('button', { name: '← Back to Dashboard' }).click();
  await expect(page).toHaveURL(/.*dashboard/);

  // Verify the draft still exists on the dashboard
  await expect(page.getByRole('heading', { name: 'Draft Cancel Delete Test' })).toBeVisible();
});
