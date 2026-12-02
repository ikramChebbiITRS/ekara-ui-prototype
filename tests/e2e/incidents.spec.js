// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Measures incidents', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/measures/explore/incidents/');
  });

  test('lists grouped errors and keeps Actions unavailable until a row is selected', async ({ page }) => {
    await expect(page.locator('#page-title')).toHaveText('Incidents - from 6 October to 1 November 2026');
    await expect(page.locator('#incident-rows tr').first()).toContainText('(3) HTTP 503 on /api/meter-reading');
    await expect(page.locator('#actions-btn')).toBeDisabled();

    await page.locator('#incident-rows input[type="checkbox"]').first().check();
    await expect(page.locator('#actions-btn')).toBeEnabled();
  });

  test('shows the rest of a long error list and opens Errors before Comment', async ({ page }) => {
    const mixed = page.locator('#incident-rows tr').nth(1);
    await mixed.getByRole('button', { name: '+ 2 more' }).click();
    await expect(mixed).toContainText('Connection timeout after 30s');
    await expect(mixed.getByRole('button', { name: 'Show less' })).toBeVisible();

    await mixed.getByRole('button', { name: 'Details' }).click();
    const panel = page.locator('#slide-panel.open');
    await expect(panel).toBeVisible();
    const headings = panel.locator('h3');
    await expect(headings.filter({ hasText: 'Errors' })).toBeVisible();
    const errorsBox = await panel.locator('h3', { hasText: 'Errors' }).boundingBox();
    const commentBox = await panel.locator('.incidents-comment').boundingBox();
    expect(errorsBox.y).toBeLessThan(commentBox.y);
    await expect(panel).toContainText('(2) Element not found: #submit-reading');
  });

  test('filters the list from the Error column search', async ({ page }) => {
    await page.locator('#error-toggle').click();
    await page.locator('#error-query').fill('503');
    await expect(page.locator('#incident-rows tr')).toHaveCount(4);
    await expect(page.locator('#incident-count')).toContainText('503');
  });
});
