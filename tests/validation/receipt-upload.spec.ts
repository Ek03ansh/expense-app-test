import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';
import path from 'path';

// Generate a minimal 1x1 white PNG in-memory (68 bytes)
function createMinimalPng(): Buffer {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
    'base64'
  );
}

test('upload a receipt and save draft with attached indicator', async ({ page }) => {
  await signIn(page);

  // Navigate to new expense form
  await page.getByRole('link', { name: 'New Expense Report' }).click();
  await expect(page).toHaveURL(/.*new-expense/);

  // Step 1: Fill item with amount >= $50
  await page.getByRole('textbox', { name: 'Expense Report Title:' }).fill('Receipt Upload Test');
  await page.locator('select').first().selectOption('Transportation');
  await page.getByRole('spinbutton').first().fill('75');

  // Expectation: Receipt upload area is visible with requirement indicator
  await expect(page.getByText('Receipt required (item ≥ $50)')).toBeVisible();
  await expect(page.getByText('Upload Receipt')).toBeVisible();

  // Step 2: Upload a small test image via the hidden file input
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: 'test-receipt.png',
    mimeType: 'image/png',
    buffer: createMinimalPng(),
  });

  // Expectation: Receipt shows as attached with filename
  await expect(page.getByText('test-receipt.png')).toBeVisible();

  // Step 3: Save as draft
  await page.getByRole('button', { name: 'Save as Draft' }).click();

  // Expectation: Redirected to dashboard with new draft listed
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByRole('heading', { name: 'Receipt Upload Test' })).toBeVisible();
});
