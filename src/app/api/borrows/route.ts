import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest) {
  try {
    // 1. Get the authenticated user from Clerk
    const { userId: clerkId } = await auth(); 

    const { searchParams } = new URL(req.url);
    const queryUserId = searchParams.get("userId");

    // Logic: Use query ID if provided (admin view), otherwise use the logged-in user's ID
    const targetUserId = queryUserId || clerkId;

    if (!targetUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const borrows = await prisma.borrow.findMany({
      where: {
        // Note: If you stored clerkId in the DB, use that. 
        // If you used internal IDs, you might need to find the user first.
        user: { clerkId: targetUserId } 
      },
      include: {
        items: {
          select: {
            qtyRequested: true,
            dishware: {
              select: {
                name: true,
                primaryImageUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(borrows, { status: 200 });
  } catch (error: any) {
    console.error("GET_BORROWS_ERROR:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { purpose, pickupAt, returnDueAt, items } = body;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Find the internal User record via Clerk ID
      const user = await tx.user.findUnique({ where: { clerkId } });
      if (!user) throw new Error("User record not found in database.");

      for (const item of items) {
        const { dishwareId, qtyRequested } = item;

        const dish = await tx.dishware.findUnique({
          where: { id: dishwareId },
          select: { name: true, qtyTotal: true }
        });
        if (!dish) throw new Error(`Dishware ${dishwareId} not found.`);

        // 3. Calculate currently "Committed" stock across ALL states
        const aggregate = await tx.borrowItem.aggregate({
        _sum: { qtyRequested: true },
        where: {
            dishwareId: dishwareId,
            // Removing the 'borrow: { status: ... }' filter counts everything
        }
        });

        const committed = aggregate._sum.qtyRequested || 0;
        const realTimeAvailable = dish.qtyTotal - committed;

        if (realTimeAvailable < qtyRequested) {
          throw new Error(`${dish.name} is fully booked. Available: ${realTimeAvailable}`);
        }
      }

      // 4. Create the Borrow using the internal user.id
      return await tx.borrow.create({
        data: {
          userId: user.id, // Internal ID from our DB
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
    console.error("POST_BORROW_ERROR:", error.message);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}