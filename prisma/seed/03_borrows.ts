import { PrismaClient, BorrowStatus } from "../../src/generated/prisma";

const db = new PrismaClient();
const log = (msg: string) => console.log("seeds", msg);

async function main() {
  log("Seeding Borrows…");

  // 1. Ensure a User exists to attach the borrow to
  // Using upsert so we have a reliable ID to use
  const user = await db.user.upsert({
    where: { email: "tester@lexzerowaste.org" },
    update: {},
    create: {
      id: "seed_user_1",
      clerkId: "clerk_seed_123",
      name: "Testy McTester",
      email: "tester@lexzerowaste.org",
      role: "borrower",
    },
  });

  // 2. Find the Dishware items created in 02_dishware.ts
  const plate10 = await db.dishware.findFirst({ where: { name: 'Plate 10"' } });
  const cup8 = await db.dishware.findFirst({ where: { name: "Cup 8oz" } });

  if (!plate10 || !cup8) {
    throw new Error("Could not find dishware from 02_dishware.ts. Did you run that seed first?");
  }

  // 3. Create a Borrow Record
  // We check if this user already has a "Neighborhood BBQ" borrow to keep it idempotent
  const existingBorrow = await db.borrow.findFirst({
    where: { userId: user.id, notes: "Neighborhood BBQ" }
  });

  if (!existingBorrow) {
    await db.borrow.create({
      data: {
        userId: user.id,
        notes: "Neighborhood BBQ",
        pickupAt: new Date("2026-06-01T10:00:00Z"),
        returnDueAt: new Date("2026-06-03T10:00:00Z"),
        status: "pending" as BorrowStatus,
        items: {
          create: [
            {
              dishwareId: plate10.id,
              qtyRequested: 20,
            },
            {
              dishwareId: cup8.id,
              qtyRequested: 15,
            },
          ],
        },
      },
    });

    // 4. Update the Dishware inventory to reflect the borrowed items
    // In a real app, your POST route does this, but for a seed we do it manually
    await db.dishware.update({
      where: { id: plate10.id },
      data: { qtyBorrowed: { increment: 20 } },
    });

    await db.dishware.update({
      where: { id: cup8.id },
      data: { qtyBorrowed: { increment: 15 } },
    });

    log("Created BBQ Borrow for 'Plate 10\"' and 'Cup 8oz'");
  } else {
    log("BBQ Borrow already exists, skipping.");
  }

  log("Borrows done.");
}

main()
  .catch((e) => {
    console.error("Seed borrows failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());