import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { test as setup } from "@playwright/test";

/**
 * Logs in once via the real Clerk UI and saves cookies/session to auth.json.
 * Local: `.env` via playwright.config. CI: workflow writes `tests/e2e/.env.e2e.ci`
 * (workers do not always inherit step env; loading the file here fixes that).
 */
const authFile = path.join(__dirname, "..", "auth.json");
const ciEnvFile = path.join(__dirname, "..", ".env.e2e.ci");

setup("authenticate", async ({ page }) => {
  if (fs.existsSync(ciEnvFile)) {
    dotenv.config({ path: ciEnvFile, override: true, quiet: true });
  }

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
