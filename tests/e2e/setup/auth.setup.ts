import path from "path";
import { test as setup } from "@playwright/test";

/**
 * Logs in once via the real Clerk UI and saves cookies/session to auth.json.
 * Credentials come from E2E_CLERK_USER_EMAIL / E2E_CLERK_USER_PASSWORD (see `.env`;
 * loaded in playwright.config.ts). CI can set the same variables as secrets.
 */
const authFile = path.join(__dirname, "..", "auth.json");

setup("authenticate", async ({ page }) => {
  const email = process.env.E2E_CLERK_USER_EMAIL?.trim();
  const password = process.env.E2E_CLERK_USER_PASSWORD;
  if (!email || !password) {
    const hint =
      process.env.GITHUB_ACTIONS === "true"
        ? "Add repository secrets E2E_CLERK_USER_EMAIL and E2E_CLERK_USER_PASSWORD (Settings → Secrets and variables → Actions). Fork PRs do not receive secrets unless you use pull_request_target (not recommended) or run from the same repo."
        : "Add E2E_CLERK_USER_EMAIL and E2E_CLERK_USER_PASSWORD to .env at the project root, or export them.";
    throw new Error(`Missing E2E Clerk credentials. ${hint}`);
  }

  await page.goto("/sign-in", { waitUntil: "domcontentloaded" });

  const emailInput = page.locator('input[name="identifier"]');
  const passwordInput = page.locator('input[name="password"]');
  await emailInput.waitFor({ state: "visible", timeout: 30_000 });
  await emailInput.fill(email);
  await passwordInput.fill(password);

  try {
    await Promise.all([
      page.waitForURL((url) => !url.pathname.includes("/sign-in"), { timeout: 90_000 }),
      page.getByRole("button", { name: /^log in$/i }).click(),
    ]);
  } catch {
    const clerkError = await page
      .locator('[class*="text-red"]')
      .first()
      .textContent()
      .catch(() => null);
    throw new Error(
      clerkError?.trim()
        ? `Clerk rejected sign-in: ${clerkError.trim()}`
        : [
            "Still on /sign-in after clicking Log In.",
            "Confirm E2E_CLERK_USER_EMAIL / E2E_CLERK_USER_PASSWORD match a real user in this Clerk application,",
            "and that CAPTCHA / MFA is not blocking automation (see Clerk dashboard).",
          ].join(" "),
    );
  }

  await page.context().storageState({ path: authFile });
});
