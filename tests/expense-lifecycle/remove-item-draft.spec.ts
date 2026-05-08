import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('add two items, remove one, verify total recalculates and save as draft', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Fill the report title
  await page.getByRole('textbox', { name: 'Expense Report Title: *' }).fill('Remove Item Test');

  // --- Item 1: Transportation $30.00 ---
  // The first item starts in edit mode by default
  await page.getByLabel('Category: *').selectOption('Transportation');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('30.00');

  // Verify running total reflects only item 1
  await expect(page.getByText('Total: $30.00')).toBeVisible();

  // Collapse item 1 by clicking Done, then add a second item
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: '+ Add Item' }).click();

  // --- Item 2: Meals & Entertainment $20.00 ---
  // Item 2 opens in edit mode; item 1 is read-only so label selectors target item 2
  await page.getByLabel('Category: *').selectOption('Meals & Entertainment');
  await page.getByRole('spinbutton', { name: 'Amount ($): *' }).fill('20.00');

  // Verify running total sums both items ($30 + $20 = $50)
  await expect(page.getByText('Total: $50.00')).toBeVisible();

  // Collapse item 2 so both items are in read-only view
  await page.getByRole('button', { name: 'Done' }).click();

  // Verify both items are visible before deletion
  await expect(page.getByText('$30.00').first()).toBeVisible();
  await expect(page.getByText('$20.00').first()).toBeVisible();

  // Delete item 1 (Transportation $30.00) using the first 🗑️ button
  // The button has title="Remove Item" — use .first() since there are two delete buttons
  await page.getByRole('button', { name: '🗑️' }).first().click();

  // Verify running total recalculates to only item 2's amount
  await expect(page.getByText('Total: $20.00')).toBeVisible();

  // Verify the deleted item's $30.00 amount is no longer present in any item row
  await expect(page.getByText('Transport')).not.toBeVisible();

  // Verify only one delete button remains (confirming only one item is left)
  await expect(page.getByRole('button', { name: '🗑️' })).toHaveCount(1);

  // Save the report as a draft
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Verify redirect to dashboard
  await expect(page).toHaveURL(/.*dashboard/);

  // Verify the draft appears with the correct title
  await expect(page.getByRole('heading', { name: 'Remove Item Test' })).toBeVisible();

  // Verify the dashboard card shows the recalculated total and single item count
  const card = page.locator(':has(> :has(h3:text("Remove Item Test")))').first();
  await expect(card.getByText('$20.00')).toBeVisible();
  await expect(card.getByText('1 item')).toBeVisible();
});
