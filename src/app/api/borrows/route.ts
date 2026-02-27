import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get limit from query params (default to 10 if not provided)
    const { searchParams } = new URL(req.url);

      if (!clerkId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 10;

    // Find the user by their Clerk ID
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const borrows = await prisma.borrow.findMany({
      where: { userId: user.id },
      include: {
        user: true,
        items: { include: { dishware: true } },
      },
      orderBy: { createdAt: "desc" }, // Most recent first
      take: limit,
    });


    return NextResponse.json(borrows);
  } catch (error: any) {
    console.error("GET_BORROWS_ERROR:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkIdFromAuth } = await auth();
    const body = await req.json();
    const { userId: bodyClerkId, notes, pickupAt, returnDueAt, items } = body;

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
          notes,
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