import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Ship your SaaS faster');
  });

  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('h1')).toContainText('Sign in');
  });

  test('register page loads', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toContainText('Create account');
  });

  test('forgot password page loads', async ({ page }) => {
    await page.goto('/forgot-password');
    await expect(page.locator('h1')).toContainText('Forgot password');
  });

  test('login form shows validation errors', async ({ page }) => {
    await page.goto('/login');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Invalid')).toBeVisible();
  });

  test('register form shows validation errors', async ({ page }) => {
    await page.goto('/register');
    await page.click('button[type="submit"]');
    await expect(page.locator('.text-destructive')).toBeVisible();
  });

  test('pricing page loads with 3 plans', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.locator('h1')).toContainText('pricing');
    await expect(page.locator('text=Free')).toBeVisible();
    await expect(page.locator('text=Pro')).toBeVisible();
    await expect(page.locator('text=Enterprise')).toBeVisible();
  });

  test('features page loads', async ({ page }) => {
    await page.goto('/features');
    await expect(page.locator('h1')).toContainText('Features');
  });

  test('privacy and terms pages load', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('h1')).toContainText('Privacy');

    await page.goto('/terms');
    await expect(page.locator('h1')).toContainText('Terms');
  });

  test('navigation links work', async ({ page }) => {
    await page.goto('/');
    await page.click('a:has-text("Features")');
    await expect(page).toHaveURL(/features/);

    await page.click('a:has-text("Pricing")');
    await expect(page).toHaveURL(/pricing/);
  });
});
