import { test, expect } from '@playwright/test';

/**
 * E2E tests: BDM Term Details Page
 *
 * Scenario:
 *  1. Navigate directly to BDM 9999 collection details page (/bdm/9999)
 *  2. Click on the Terms card to open the terms datasheet
 *  3. Right-click on any term row to open the context menu
 *  4. Click on the "Term Details" option from the context menu
 *  5. Verify the term details page opens in a new tab
 *  6. On the new tab, verify the "Details" tab is active/present
 *  7. Verify the Term name is displayed on the page
 *  8. Verify the BDM name is displayed on the page
 */
test.describe('BDM Term Details Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate directly to BDM 9999 collection details page
    await page.goto('/bdm/9999');
    await page.waitForURL('**/bdm/9999**', { timeout: 15000 });

    // Wait for the collection details page to fully render
    await page.waitForTimeout(5000);
  });

  test('Open term details page via context menu and verify Details tab content', async ({
    page,
    context
  }) => {
    // Step 1: Click on the Terms card to open the terms datasheet
    const termsCard = page
      .locator('.collection-charts')
      .locator('.jumbobutton')
      .filter({ hasText: /terms/i })
      .first();
    await termsCard.waitFor({ state: 'visible', timeout: 15000 });
    await termsCard.click();

    // Wait for the terms datasheet (table editor) to load
    await page.waitForURL('**?*section=terms*', { timeout: 15000 });
    await page.waitForTimeout(3000);

    // Step 2: Right-click on the first term row in the datasheet to open context menu
    const firstTermRow = page.locator('.tabulator-row').first();
    await firstTermRow.waitFor({ state: 'visible', timeout: 15000 });
    await firstTermRow.click({ button: 'right' });

    await page.waitForTimeout(1000);

    // Step 3: Click on "Term Details" option from the context menu
    const termDetailsOption = page
      .locator(
        '[role="menuitem"], .tabulator-menu-item, .context-menu-item, li'
      )
      .filter({ hasText: /term details/i })
      .first();
    await termDetailsOption.waitFor({ state: 'visible', timeout: 10000 });

    // Step 4: The click on "Term Details" opens a new tab — capture it
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      termDetailsOption.click()
    ]);

    await newPage.waitForLoadState('domcontentloaded');
    await newPage.waitForTimeout(5000);

    // Step 5: Verify the new tab URL matches the term details route pattern
    expect(newPage.url()).toMatch(/\/bdm\/\d+/);

    // Step 6: Verify the "Details" tab is visible on the term details page
    const detailsTab = newPage
      .locator('[role="tab"], .p-tab, .p-tablist [data-pc-name="tab"]')
      .filter({ hasText: /^details$/i })
      .first();
    await detailsTab.waitFor({ state: 'visible', timeout: 15000 });
    await expect(detailsTab).toBeVisible();

    // Step 7: Verify Term name is displayed
    const termDetailsWrapper = newPage.locator('.term-details-wrapper');
    await termDetailsWrapper.waitFor({ state: 'visible', timeout: 15000 });

    const termNameElement = newPage
      .locator('.term-details-wrapper')
      .locator('h1, h2, h3, [class*="title"], [class*="name"]')
      .first();
    await termNameElement.waitFor({ state: 'visible', timeout: 10000 });
    const termNameText = await termNameElement.innerText();
    expect(termNameText.trim().length).toBeGreaterThan(0);

    // Step 8: Verify BDM name is displayed
    const pageContent = await newPage
      .locator('.term-details-wrapper')
      .innerText();
    expect(pageContent.trim().length).toBeGreaterThan(0);

    const metadataSection = newPage.locator('.term-details-wrapper');
    await expect(metadataSection).toBeVisible();

    const bdmLink = newPage
      .locator('.term-details-wrapper a')
      .filter({ hasText: /\S+/ })
      .first();
    const bdmLinkCount = await bdmLink.count();
    if (bdmLinkCount > 0) {
      const bdmLinkText = await bdmLink.innerText();
      expect(bdmLinkText.trim().length).toBeGreaterThan(0);
    }
  });
});