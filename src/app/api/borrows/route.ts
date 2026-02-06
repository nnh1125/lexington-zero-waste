import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const queryUserId = searchParams.get("userId");

    // DEBUG: If userId is "all", fetch everything. 
    // Otherwise, try to filter.
    const where = (queryUserId && queryUserId !== "all") 
      ? { 
          OR: [
            { userId: queryUserId },
            { user: { clerkId: queryUserId } }
          ]
        } 
      : {}; // Empty object means "fetch all"

    const borrows = await prisma.borrow.findMany({
      where,
      include: {
        user: true, // Add this so you can see the REAL IDs to use next time
        items: { include: { dishware: true } }
      }
    });

    return NextResponse.json(borrows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkIdFromAuth } = await auth();
    const body = await req.json();
    const { userId: bodyClerkId, purpose, pickupAt, returnDueAt, items } = body;

    // Use Clerk ID from Auth, or fall back to body for CURL testing
    const clerkId = clerkIdFromAuth || bodyClerkId;

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized: No Clerk ID found" }, { status: 401 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Find User by Clerk ID
      const user = await tx.user.findUnique({ where: { clerkId } });
      if (!user) throw new Error(`User with clerkId ${clerkId} not found in DB.`);

      // 2. Validate Items (Only if items are provided)
      if (items && items.length > 0) {
        for (const item of items) {
          const { dishwareId, qtyRequested } = item;

          const dish = await tx.dishware.findUnique({
            where: { id: dishwareId },
            select: { name: true, qtyTotal: true }
          });
          if (!dish) throw new Error(`Dishware ${dishwareId} not found.`);

          const aggregate = await tx.borrowItem.aggregate({
            _sum: { qtyRequested: true },
            where: { dishwareId }
          });

          const committed = aggregate._sum.qtyRequested || 0;
          const realTimeAvailable = dish.qtyTotal - committed;

          if (realTimeAvailable < qtyRequested) {
            throw new Error(`${dish.name} is fully booked. Available: ${realTimeAvailable}`);
          }
        }
      }

      // 3. Create the Borrow
      return await tx.borrow.create({
        data: {
          userId: user.id,
          purpose,
          pickupAt: new Date(pickupAt),
          returnDueAt: new Date(returnDueAt),
          status: "approved", // Use the exact string/enum from your schema
          items: {
            create: items?.map((i: any) => ({
              dishwareId: i.dishwareId,
              qtyRequested: i.qtyRequested,
            })) || [],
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