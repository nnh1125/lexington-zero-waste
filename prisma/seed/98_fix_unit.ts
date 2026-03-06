/**
 * 98_fix_unit.ts — Set unit=1 for all dishware (fix legacy/hardcoded unit of 10)
 * Run: pnpm exec tsx prisma/seed/98_fix_unit.ts
 */

import { PrismaClient } from "../../src/generated/prisma";

const db = new PrismaClient();

async function main() {
  const result = await db.dishware.updateMany({
    where: {},
    data: { unit: 1 },
  });
  console.log(`Updated ${result.count} dishware records to unit=1`);
}

main()
  .catch((e) => {
    console.error("Fix unit failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
