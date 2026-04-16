import { test, expect } from "@playwright/test";

test.describe("Admin - Filter Requests", () => {
  // Three statuses to check
  test("admin click on past borrows filter", async ({ page }) => {
    await page.goto("/admin/borrows");
    // Check the past borrows checkbox
    const container = page.locator('div:has(span:has-text("Current Borrows"))').first();
    console.log(page.url());
    await container.locator('input[type="checkbox"]').nth(1).check();

    // Check if every label of item is "Complteted"
    const cards = page.locator('div:has(h2)');
    const count = await cards.count();
    console.log(`Found ${count} cards on the page.`);

    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);

      await expect(card.locator('span').first()).toHaveText('Completed');
    }

    // Go the next page if there is one
    const nextButton = page.getByRole("button", { name: "Next >" });
    while (await nextButton.isEnabled()) {
      await nextButton.click();

      const cards = page.locator('div:has(h2)');
      const count = await cards.count();

      for (let i = 0; i < count; i++) {
        const card = cards.nth(i);

        await expect(card.locator('span').first()).toHaveText('Completed');
      }
    }
  });
  test("admin click on current borrows filter", async ({ page }) => {
    await page.goto("/admin/borrows");
    // Check the current borrows checkbox
    const container = page.locator('div:has(span:has-text("Current Borrows"))').first();
    await container.locator('input[type="checkbox"]').nth(0).check();

    // Check if every label of item is "Approved", "Active", or "Returned"
    const cards = page.locator('div:has(> h2)');
    // Wait for at least one card to be visible
    await expect(cards.first()).toBeVisible({ timeout: 30_000 });
    const count = await cards.count();
    console.log(`Found ${count} cards on the page.`);

    for (let i = 0; i < count - 1; i++) {
      const card = cards.nth(i);

      console.log(`Card ${i + 1}: ${ await card.textContent()}`);

      await expect(card.locator('span').first()).toHaveText(/Approved|Active|Returned/);
    }

    // Go the next page if there is one
    const nextButton = page.getByRole("button", { name: "Next >" });
    while (await nextButton.isEnabled()) {
      await nextButton.click();

      const cards = page.locator('div:has(h2)');
      const count = await cards.count();

      for (let i = 0; i < count; i++) {
        const card = cards.nth(i);

        console.log(`Card ${i + 1}: ${ await card.locator('span').first().textContent()}`);

        await expect(card.locator('span').first()).toHaveText(/Approved|Active|Returned/);
      }
    }
  });
});

