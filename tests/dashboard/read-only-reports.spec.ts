import { test, expect } from '@playwright/test';
import { signIn } from '../helpers';

test('pending and approved reports do not have edit buttons', async ({ page }) => {
  await signIn(page);

  // Find a PENDING report's status badge and verify no Edit link nearby
  const pendingBadge = page.getByText('PENDING').first();
  await expect(pendingBadge).toBeVisible();
  const pendingHeader = pendingBadge.locator('..');
  await expect(pendingHeader.getByRole('link', { name: 'Edit' })).toHaveCount(0);

  // Find an APPROVED report's status badge and verify no Edit link nearby
  const approvedBadge = page.getByText('APPROVED').first();
  await expect(approvedBadge).toBeVisible();
  const approvedHeader = approvedBadge.locator('..');
  await expect(approvedHeader.getByRole('link', { name: 'Edit' })).toHaveCount(0);

  // Verify that DRAFT card DOES have an Edit link
  const draftBadge = page.getByText('DRAFT').first();
  const draftHeader = draftBadge.locator('..');
  await expect(draftHeader.getByRole('link', { name: 'Edit' })).toBeVisible();
});
