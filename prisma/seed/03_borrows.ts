import { PrismaClient, Role, BorrowStatus } from "../../src/generated/prisma";

const db = new PrismaClient();
const log = (msg: string) => console.log("seeds", msg);

async function main() {
  log("Seeding Borrows…");

  // 1. Get a borrower and dishware
  const user = await db.user.findFirst({ 
    where: { role: Role.BORROWER } 
  });

  const dishwareItems = await db.dishware.findMany({ take: 2 });

  if (!user || dishwareItems.length === 0) {
    throw new Error("Could not find a borrower or dishware. Run seed 01 and 02 first!");
  }

  const purpose = "Neighborhood BBQ";

  // 2. Create the Record
  await db.borrow.create({
    data: {
      userId: user.id,
      purpose: purpose,
      pickupAt: new Date(),
      returnDueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      // Fix: Ensure status is explicitly set from the Enum
      status: BorrowStatus.PENDING, 
      items: {
        create: dishwareItems.map((item) => ({
          dishwareId: item.id,
          // Fix: Changed 'quantity' to 'qtyRequested' per schema error
          qtyRequested: 5, 
        })),
      },
    },
  });

  log("Borrows done.");
}

main()
  .catch((e) => {
    console.error("Seed borrows failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());