import { test, expect } from '@playwright/test';

test.describe('Golden Dataset List Page', () => {
  test('Loads filters correctly', async ({ page }) => {
    await page.goto('/dataset-view');
    await page.waitForURL(
      '**/dataset-view?size=25&page=1&ordering=golden_dataset_name'
    );

    await page.waitForLoadState();

    await page.waitForSelector('#overview-filter-holder');

    const gdsFilters = await page
      .locator('#overview-filter-holder span.em-dropdown__info__title span')
      .allInnerTexts();

    const gdsGroupFilters = await page
      .locator('#overview-filter-holder span.em-dropdown-group__info__title')
      .allInnerTexts();

    const expectedGdsFilters = [
      'Golden Dataset ID',
      'Golden Dataset Status',
      'DIAL Status',
      'Data Steward',
      'IT Lead',
      'Application',
      'Application Owner',
      'Data Domain',
      'Personal Data',
      'Business Unit',
      'Legal Entity',
      'Data Jurisdiction',
      'Key Data Elements'
    ];

    const expectedGdsGroupFilters = ['CIA Dataset', 'CIA OAR'];

    expect(gdsFilters).toEqual(expectedGdsFilters);
    expect(gdsGroupFilters).toEqual(expectedGdsGroupFilters);
  });

  test('Search functionality displays matching datasets', async ({ page }) => {
    await page.goto('/dataset-view');
    await page.waitForURL(
      '**/dataset-view?size=25&page=1&ordering=golden_dataset_name'
    );

    const searchBar = page.locator('[data-testid="gds-search-bar"]');
    await searchBar.waitFor({ state: 'visible' });
    await searchBar.click();
    // eslint-disable-next-line sonarjs/deprecation
    await searchBar.type('Test Dataset Alpha');
    await searchBar.press('Enter');

    const datasets = page.locator('[data-testid="dataset-list-item"]');
    // Wait for search result containing 'Test Dataset Alpha' to appear, up to 10s
    await page.waitForSelector(
      '[data-testid="dataset-list-item"] >> text=Test Dataset Alpha',
      { timeout: 10000 }
    );
    const includesText =
      (await datasets.locator('text=Test Dataset Alpha').count()) > 0;

    expect(includesText).toBeTruthy();
  });

  test('Pagination page size options display correct dataset counts', async ({
    page
  }) => {
    await page.goto('/dataset-view/bdl');
    await page.waitForURL(
      '**/bdl??format=json&ordering=bdls_name&page=1&size=10'
    );

    const dropdownIndices = [0, 1, 2, 3];
    const pageSizes = [10, 25, 50, 100];

    for (const index of dropdownIndices) {
      const size = pageSizes[index];

      const dropdown = page.locator('.em-select-value');
      await dropdown.click();

      let optionsCount = 0;
      let option;
      for (let attempt = 1; attempt <= 3; attempt++) {
        await dropdown.click();
        await page.waitForTimeout(300);
        const options = page.locator('.em-dropdown__options__item');
        optionsCount = await options.count();
        if (optionsCount > index) {
          option = options.nth(index);
          try {
            await option.waitFor({ state: 'visible', timeout: 2000 });
            await option.click();
            break;
          } catch {
            // Option not visible, retry
          }
        }
        await page.waitForTimeout(500);
      }
      const datasets = page.locator('.name__text');
      await datasets.first().waitFor({ state: 'visible' });

      const datasetCount = await datasets.count();

      expect(datasetCount).toBeLessThanOrEqual(size);
      expect(datasetCount).toBeGreaterThan(0);
    }
  });

  test('Filters datasets correctly by Data Steward', async ({ page }) => {
    await page.goto('/dataset-view');
    await page.waitForURL(
      '**/dataset-view?size=25&page=1&ordering=golden_dataset_name'
    );

    const filterDropdown = page.locator(
      '.em-dropdown__info__title:has-text("Data Steward")'
    );
    await filterDropdown.click();
    const filterOption = page.locator('.option-label:has-text("John Doe")');
    await filterOption.click();

    await page.waitForTimeout(10000);

    const datasets = page.locator('[data-testid="dataset-list-item"]');
    await datasets.first().waitFor({ state: 'visible' });

    const stewardElements = datasets.locator(
      '.ft-14.green-muted-text-300.dataSteward.pl-1'
    );
    const stewardTexts = await stewardElements.allInnerTexts();

    const allMatchFilter = stewardTexts.every((steward) =>
      steward.includes('John Doe')
    );
    expect(allMatchFilter).toBeTruthy();
  });

  test('Filters datasets correctly by Golden Dataset Status', async ({
    page
  }) => {
    await page.goto('/dataset-view');
    await page.waitForURL(
      '**/dataset-view?size=25&page=1&ordering=golden_dataset_name'
    );

    const filterDropdown = page.locator(
      '.em-dropdown__info__title:has-text("Golden Dataset Status")'
    );
    await filterDropdown.click();

    const filterOption = page.locator(
      '.option-label:has-text("1. Identified For Backlog")'
    );
    await filterOption.click();

    await page.waitForTimeout(10000);

    const datasets = page.locator('[data-testid="dataset-list-item"]');
    const datasetTexts = await datasets.allInnerTexts();
    const statusMatchCount = datasetTexts.filter((text) =>
      text.includes('1. Identified for backlog ')
    ).length;

    expect(statusMatchCount).toBe(datasetTexts.length);
  });

  test('Filters datasets correctly by Data Steward and Golden Dataset Status', async ({
    page
  }) => {
    await page.goto('/dataset-view');
    await page.waitForURL(
      '**/dataset-view?size=25&page=1&ordering=golden_dataset_name'
    );

    const dataStewardDropdown = page.locator(
      '.em-dropdown__info__title:has-text("Data Steward")'
    );
    await dataStewardDropdown.click();

    // Wait for dropdown options to be visible
    const dataStewardOptions = page.locator('.option-label');
    await dataStewardOptions.first().waitFor({ state: 'visible' });

    const dataStewardOption = page.locator(
      '.option-label:has-text("John Doe")'
    );
    await dataStewardOption.click();
    const goldenDatasetDropdown = page.locator(
      '.em-dropdown__info__title:has-text("Golden Dataset Status")'
    );

    await goldenDatasetDropdown.click();

    // Wait for dropdown options to be visible
    const goldenDatasetOptions = page.locator('.option-label');
    await goldenDatasetOptions.first().waitFor({ state: 'visible' });

    const goldenDatasetOption = page.locator(
      '.option-label:has-text("2. Ready for Sharing ")'
    );
    await goldenDatasetOption.click();

    await page.waitForTimeout(10000);

    const datasets = page.locator('[data-testid="dataset-list-item"]');
    await datasets.first().waitFor({ state: 'visible' });
    const datasetTexts = await datasets.allInnerTexts();

    const stewardMatchCount = datasetTexts.filter((text) =>
      text.includes('John Doe')
    ).length;
    const statusMatchCount = datasetTexts.filter((text) =>
      text.includes('2. Ready for sharing ')
    ).length;

    expect(stewardMatchCount).toBe(datasetTexts.length);
    expect(statusMatchCount).toBe(datasetTexts.length);
  });
});
