import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, purpose, pickupAt, returnDueAt, items } = body;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Verify User exists
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new Error("User not found.");

      for (const item of items) {
        const { dishwareId, qtyRequested } = item;

        // 2. Get the Dishware base info
        const dish = await tx.dishware.findUnique({
          where: { id: dishwareId },
          select: { name: true, qtyTotal: true }
        });
        if (!dish) throw new Error(`Dishware ${dishwareId} not found.`);

        // 3. Calculate currently "Committed" stock
        // Sum up all items in Borrows that are NOT 'returned'
        const aggregate = await tx.borrowItem.aggregate({
          _sum: { qtyRequested: true },
          where: {
            dishwareId: dishwareId,
            borrow: {
              status: { in: ['pending', 'picked_up'] } // Only count active/approved borrows
            }
          }
        });

        const committed = aggregate._sum.qtyRequested || 0;
        const realTimeAvailable = dish.qtyTotal - committed;

        if (realTimeAvailable < qtyRequested) {
          throw new Error(`${dish.name} is fully booked. Available: ${realTimeAvailable}`);
        }
      }

      // 4. Create the Borrow (it starts as 'pending')
      return await tx.borrow.create({
        data: {
          userId,
          purpose,
          pickupAt: new Date(pickupAt),
          returnDueAt: new Date(returnDueAt),
          status: "pending", 
          items: {
            create: items.map((i: any) => ({
              dishwareId: i.dishwareId,
              qtyRequested: i.qtyRequested,
            })),
          },
        },
      });
    });

    return NextResponse.json(result, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}