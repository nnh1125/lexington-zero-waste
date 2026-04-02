import { test, expect } from "@playwright/test";

test.describe("Borrower - Submit Small Order", () => {
  test("user can submit a small order successfully", async ({ page }) => {
    await page.goto("/user/borrow/dates");

    await page.locator('input[type="date"]').fill("2026-06-10");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page).toHaveURL(/\/user\/borrow\/search/);

    await page.getByRole("button", { name: "View Details" }).first().click();

    await expect(page).toHaveURL(/\/user\/borrow\/items\//);

    await page.getByRole("button", { name: /add to borrow/i }).click();
    await page.getByRole("button", { name: "Confirm Borrow" }).click();

    await expect(page).toHaveURL(/\/user\/borrow\/confirm/);

    const start = Date.now();

    await page.getByRole("button", { name: "Confirm" }).click();

    await expect(
      page.getByText(/your borrow has been confirmed/i)
    ).toBeVisible({ timeout: 30_000 });

    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(30_000);
  });
});
