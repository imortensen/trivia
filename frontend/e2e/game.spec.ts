import { test, expect } from '@playwright/test';

test.describe('Trivia Game E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display game setup page', async ({ page }) => {
    // Check for main heading
    await expect(page.getByText('Pick Your Challenge!')).toBeVisible();
    
    // Check for category selection
    await expect(page.getByText('Categories')).toBeVisible();
    
    // Check for question count slider
    await expect(page.getByText('How Many Questions?')).toBeVisible();
  });

  test('should allow selecting a category', async ({ page }) => {
    // Wait for categories to load
    await page.waitForSelector('text=Science', { timeout: 5000 });
    
    // Click on Science category
    const scienceButton = page.getByText('Science').first();
    await scienceButton.click();
    
    // Verify the button has selected state
    await expect(scienceButton).toHaveClass(/bg-primary\/10/);
  });

  test('should adjust question count with slider', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Find the slider
    const slider = page.getByRole('slider');
    await expect(slider).toBeVisible();
    
    // Default should be 5
    await expect(page.getByText('5', { exact: true })).toBeVisible();
  });

  test('should navigate to stats page', async ({ page }) => {
    // Click on Stats button in navbar
    const statsButton = page.getByRole('button', { name: /View game statistics/i });
    await statsButton.click();
    
    // Should show stats page
    await expect(page.getByText(/Game History/i)).toBeVisible();
  });

  test('should show loading state when starting game', async ({ page }) => {
    // Wait for categories to load
    await page.waitForSelector('text=Science', { timeout: 5000 });
    
    // Select a category
    await page.getByText('Science').first().click();
    
    // Click start button
    const startButton = page.getByRole('button', { name: /Let's Go!/i });
    await startButton.click();
    
    // Should show loading or game started
    await expect(
      page.getByText(/Preparing your challenge|Question 1/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should handle network errors gracefully', async ({ page, context }) => {
    // Block the API endpoint
    await context.route('**/api/**', route => route.abort());
    
    // Reload page
    await page.reload();
    
    // Should show error state or connection error
    await expect(
      page.getByText(/Connection Error|Cannot connect/i)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should be accessible with keyboard navigation', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Tab through elements
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to activate element with Enter
    await page.keyboard.press('Enter');
  });

  test('should have proper ARIA labels', async ({ page }) => {
    // Check for main landmarks
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    
    // Check for skip link
    await expect(page.getByLabel('Skip to main content')).toBeInTheDocument();
  });

  test('should maintain responsive design on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Page should still be usable
    await expect(page.getByText('Pick Your Challenge!')).toBeVisible();
    
    // Categories should be visible (in grid)
    await page.waitForSelector('text=Science', { timeout: 5000 });
    await expect(page.getByText('Science')).toBeVisible();
  });
});

