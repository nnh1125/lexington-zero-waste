import { test, expect } from "@playwright/test";

test.describe("Borrower - Borrow One of Each Item", () => {
  test("user can add one of every available item and submit", async ({ page }) => {
    await page.goto("/user/borrow/dates");
    await page.locator('input[type="date"]').fill("2026-06-10");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/\/user\/borrow\/search/);

    const detailButtons = page.getByRole("button", { name: "View Details" });
    await detailButtons.first().waitFor();
    const count = await detailButtons.count();
    expect(count).toBeGreaterThan(0);

    let itemsAdded = 0;

    for (let i = 0; i < count; i++) {
      await page.getByRole("button", { name: "View Details" }).nth(i).click();
      await expect(page).toHaveURL(/\/user\/borrow\/items\//);

      const availableCount = page.getByText("Available").locator("+ p");
      await availableCount.waitFor();
      const availableText = await availableCount.textContent();
      const available = parseInt(availableText ?? "0", 10);

      if (available === 0) {
        if (i < count - 1) {
          await page.getByRole("link", { name: /continue borrow/i }).click();
          await expect(page).toHaveURL(/\/user\/borrow\/search/);
        }
        continue;
      }

      await page.getByRole("button", { name: /add to borrow/i }).click();
      itemsAdded++;

      if (i < count - 1) {
        await page.getByRole("link", { name: /continue borrow/i }).click();
        await expect(page).toHaveURL(/\/user\/borrow\/search/);
      }
    }

    test.skip(itemsAdded === 0, "No items had available stock for this date");

    await page.getByRole("button", { name: "Confirm Borrow" }).click();
    await expect(page).toHaveURL(/\/user\/borrow\/confirm/);
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(
      page.getByText(/your borrow has been confirmed/i)
    ).toBeVisible({ timeout: 30_000 });
  });
});