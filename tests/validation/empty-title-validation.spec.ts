import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('save as draft with empty title shows validation error dialog', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Leave the title empty and click Save as Draft
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Assert NotificationDialog appears with validation error
  await expect(page.getByRole('heading', { name: 'Validation Error' })).toBeVisible();
  await expect(page.getByText('Please enter a title for the expense report.')).toBeVisible();

  // Dismiss the dialog
  await page.getByRole('button', { name: 'OK' }).click();

  // Assert user stays on the form
  await expect(page).toHaveURL(/.*new-expense/);
  await expect(page.getByRole('heading', { name: 'Submit New Expense Report' })).toBeVisible();
});

test('submit with empty title is blocked by form validation', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill item fields but leave title empty
  await page.locator('select').first().selectOption('Meals & Entertainment');
  await page.getByRole('spinbutton').first().fill('25.00');

  // Attempt to submit
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Assert user stays on the form (browser native validation prevents submission)
  await expect(page).toHaveURL(/.*new-expense/);
  await expect(page.getByRole('heading', { name: 'Submit New Expense Report' })).toBeVisible();

  // Assert the title input is invalid via the required constraint
  const titleInput = page.getByRole('textbox', { name: 'Expense Report Title:' });
  await expect(titleInput).toBeVisible();
  const isValid = await titleInput.evaluate(
    (el: HTMLInputElement) => el.validity.valid
  );
  expect(isValid).toBe(false);
});

test('submit with title but incomplete items shows validation error dialog', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill only the title
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Incomplete Report');

  // Close the item edit mode so required item fields are not in the DOM
  await page.getByRole('button', { name: 'Done' }).click();

  // Submit the form — handleSubmit runs and finds no valid items
  await page.getByRole('button', { name: 'Submit Expense Report' }).click();

  // Assert NotificationDialog appears with item validation error
  await expect(page.getByRole('heading', { name: 'Validation Error' })).toBeVisible();
  await expect(page.getByText('Please add at least one complete expense item.')).toBeVisible();

  // Dismiss the dialog
  await page.getByRole('button', { name: 'OK' }).click();

  // Assert user stays on the form
  await expect(page).toHaveURL(/.*new-expense/);
  await expect(page.getByRole('heading', { name: 'Submit New Expense Report' })).toBeVisible();
});
