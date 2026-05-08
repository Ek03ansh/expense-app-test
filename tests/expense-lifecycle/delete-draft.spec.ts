import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('delete a draft expense report', async ({ page }) => {
  await signIn(page);

  // First create a draft we can delete
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Draft To Delete');
  await page.locator('select').first().selectOption('Other');
  await page.getByRole('spinbutton').first().fill('10.00');
  await page.getByRole('button', { name: 'Save as Draft' }).click();
  await expect(page).toHaveURL(/.*dashboard/);

  // Verify draft appears
  await expect(page.getByRole('heading', { name: 'Draft To Delete' })).toBeVisible();

  // Click Edit on the draft
  const draftHeading = page.getByRole('heading', { name: 'Draft To Delete' });
  const draftCard = draftHeading.locator('..');
  await draftCard.getByRole('link', { name: 'Edit' }).click();
  await expect(page).toHaveURL(/.*edit-expense\/.*/);

  // Click Delete Draft to open confirmation modal
  await page.getByRole('button', { name: 'Delete Draft' }).click();

  // Confirm deletion in the modal
  await page.getByRole('button', { name: 'Delete', exact: true }).click();

  // Verify redirect to dashboard and draft is gone
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Draft To Delete' })).not.toBeVisible();
});
