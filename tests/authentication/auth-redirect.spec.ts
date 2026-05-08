import { test, expect } from '@playwright/test';

test('unauthenticated user visiting /dashboard is redirected to /signin', async ({ page }) => {
  await page.goto('/dashboard');

  // Should redirect to the sign-in page
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});

test('unauthenticated user visiting /new-expense is redirected to /signin', async ({ page }) => {
  await page.goto('/new-expense');

  // Should redirect to the sign-in page
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});

test('unauthenticated user visiting /insights is redirected to /signin', async ({ page }) => {
  await page.goto('/insights');

  // Should redirect to the sign-in page
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});

test('unauthenticated user visiting /edit-expense/:id is redirected to /signin', async ({ page }) => {
  await page.goto('/edit-expense/some-id');

  // Should redirect to the sign-in page
  await expect(page).toHaveURL(/.*signin/);
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});
