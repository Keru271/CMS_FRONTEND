import { test, expect } from '@playwright/test';
import { setupAuthenticatedSession } from './helpers/auth.helper';

test.describe('End-to-End: miordr Competitive Gap Closure (GAP-01 through GAP-07)', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
  });

  test('GAP-01: Migration & Portability Center renders import, redirects, and export tabs', async ({ page }) => {
    await page.goto('/migrations');

    await expect(page.locator('h1', { hasText: /Migration & Portability Center/i })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('button', { hasText: 'shopify' })).toBeVisible();
    await expect(page.locator('button', { hasText: 'woocommerce' })).toBeVisible();

    // Switch to URL Redirects tab
    await page.locator('button', { hasText: /URL Redirects/i }).click();
    await expect(page.locator('text=SEO URL Redirects')).toBeVisible();

    // Switch to Export Data tab
    await page.locator('button', { hasText: /Export Data/i }).click();
    await expect(page.locator('button', { hasText: /Export JSON Archive/i })).toBeVisible();
  });

  test('GAP-02: Billing page displays 0% platform fee and transparent charge breakdown', async ({ page }) => {
    await page.goto('/billing');

    await expect(page.locator('text=Transparent Cost & Charge Breakdown')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=0% Platform Transaction Fee')).toBeVisible();
  });

  test('GAP-03: Orders page displays multi-location inventory and checkout controls', async ({ page }) => {
    await page.goto('/orders');

    await expect(page.locator('text=Multi-Location Inventory')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=Checkout Controls & Abandoned Checkouts')).toBeVisible();
  });

  test('GAP-04: Themes page displays Theme Portability & Version Rollback panel', async ({ page }) => {
    await page.goto('/themes');

    await expect(page.locator('text=Theme Portability, Compatibility & Version Rollback')).toBeVisible({ timeout: 15000 });
  });

  test('GAP-05: Analytics page displays 7-Step Funnel & Segments tab', async ({ page }) => {
    await page.goto('/analytics');

    const funnelTab = page.locator('button', { hasText: /7-Step Funnel & Segments/i });
    await expect(funnelTab).toBeVisible({ timeout: 15000 });
    await funnelTab.click();

    await expect(page.locator('text=7-Step Conversion Funnel')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Customer Segments')).toBeVisible();
  });

  test('GAP-06: Operations Center displays store health, backups, and deployments', async ({ page }) => {
    await page.goto('/operations');

    await expect(page.locator('h1', { hasText: /Managed Operations, Backups & Recovery/i })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('button', { hasText: /Create Full Backup/i })).toBeVisible();
    await expect(page.locator('text=Security & Operations Audit Log')).toBeVisible();
  });

  test('GAP-07: B2B & Wholesale Studio displays companies, price lists, and purchase orders', async ({ page }) => {
    await page.goto('/b2b');

    await expect(page.locator('h1', { hasText: /B2B & Wholesale Commerce/i })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('button', { hasText: /Add Company/i })).toBeVisible();

    await page.locator('button', { hasText: /Price Lists/i }).click();
    await expect(page.locator('button', { hasText: /Create Price List/i })).toBeVisible();

    await page.locator('button', { hasText: /Purchase Orders/i }).click();
    await expect(page.locator('text=Purchase Orders & Approvals')).toBeVisible();
  });
});
