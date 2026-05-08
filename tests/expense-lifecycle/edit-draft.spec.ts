import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('edit a draft expense report', async ({ page }) => {
  await signIn(page);

  // Find the draft report and click Edit
  const draftCard = page.locator('article, div').filter({ hasText: 'DRAFT' }).filter({ hasText: 'Edit' }).first();
  const editLink = draftCard.getByRole('link', { name: 'Edit' });
  await editLink.click();

  // Verify we're on the edit page
  await expect(page).toHaveURL(/.*edit-expense\/.*/);

  // Modify the description field
  const descriptionField = page.getByRole('textbox', { name: 'Overall Description:' });
  await descriptionField.fill('Updated description via edit');

  // Save as draft again
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Verify redirect back to dashboard
  await expect(page).toHaveURL(/.*dashboard/);
});
