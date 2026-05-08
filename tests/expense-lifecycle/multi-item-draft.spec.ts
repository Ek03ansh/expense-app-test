import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('add multiple line items and verify total updates', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill report title
  await page.getByRole('textbox', { name: 'Expense Report Title: *' }).fill('Multi-Item Draft');

  // Fill first item — it starts in edit mode by default
  await page.getByLabel('Category: *').selectOption('Transportation');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('25.50');

  // Verify total reflects only the first item
  await expect(page.getByText('Total: $25.50')).toBeVisible();

  // Collapse item 1 by clicking Done, then add a second item
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: '+ Add Item' }).click();

  // Item 2 opens in edit mode; item 1 is now read-only so
  // the label-based selectors resolve to item 2's fields
  await page.getByLabel('Category: *').selectOption('Meals & Entertainment');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('14.75');

  // Verify total now sums both items ($25.50 + $14.75 = $40.25)
  await expect(page.getByText('Total: $40.25')).toBeVisible();

  // Save as draft
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Verify redirect to dashboard and the draft appears with correct total
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Multi-Item Draft' })).toBeVisible();

  // Confirm the dashboard card shows the combined total and item count
  const card = page.locator(':has(> :has(h3:text("Multi-Item Draft")))').first();
  await expect(card.getByText('$40.25')).toBeVisible();
  await expect(card.getByText('2 items')).toBeVisible();
});
