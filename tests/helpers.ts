import { Page } from '@playwright/test';

/** Sign in using the demo credentials and land on the dashboard. */
export async function signIn(page: Page) {
  await page.goto('/signin');
  await page.getByRole('button', { name: 'Use Demo Credentials' }).click();
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('**/dashboard');
}
