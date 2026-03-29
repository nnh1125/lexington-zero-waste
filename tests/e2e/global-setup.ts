import fs from "fs";
import path from "path";
import dotenv from "dotenv";

/**
 * CI writes tests/e2e/.env.e2e.ci from GitHub secrets before `playwright test`.
 * Load it here so the main process (and any inherited env) sees E2E_* before workers start.
 */
export default async function globalSetup() {
  const ciEnvFile = path.join(__dirname, ".env.e2e.ci");
  if (fs.existsSync(ciEnvFile)) {
    dotenv.config({ path: ciEnvFile, override: true, quiet: true });
  }
}
