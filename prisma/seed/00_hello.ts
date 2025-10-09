import { PrismaClient } from "../../src/generated/prisma";
const db = new PrismaClient();

async function main() {
  console.log("Connecting to DB…");
  const now = await db.$queryRaw<Array<{ now: Date }>>`SELECT NOW() as now`;
  console.log("✅ DB time:", now[0].now.toISOString());
}
main().finally(() => db.$disconnect());
