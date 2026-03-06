import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { BorrowStatus } from "@/generated/prisma";
import type { Prisma } from "@/generated/prisma";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const bodyClerkId = searchParams.get("userId");

    // Use Clerk ID from Auth, or fall back to query param for testing
    const effectiveClerkId = clerkId || bodyClerkId;

    if (!effectiveClerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find the user by their Clerk ID
    let user = clerkId
      ? await prisma.user.findUnique({ where: { clerkId } })
      : null;

    // If not found by clerkId, try by Prisma ID
    if (!user) {
      user = await prisma.user.findUnique({
        where: { id: effectiveClerkId },
      });
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user is admin
    const isAdmin = user.role === "admin";

    // Get limit from query params (default to 100 if not provided)
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 100;
    
    const borrowerName = searchParams.get("borrowerName");
    const itemName = searchParams.get("itemName");
    const borrowStartDate = searchParams.get("borrowStartDate");
    const borrowEndDate = searchParams.get("borrowEndDate");
    const currentBorrows = searchParams.get("currentBorrows") === "true";
    const pastBorrows = searchParams.get("pastBorrows") === "true";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    // Build where clause
    const where: Prisma.BorrowWhereInput = {};

    // If not admin, only show user's own borrows
    if (!isAdmin) {
      where.userId = user.id;
    }

    // Filter by borrower name (admin only)
    if (isAdmin && borrowerName) {
      where.user = {
        name: {
          contains: borrowerName,
          mode: "insensitive",
        },
      };
    }

    // Filter by item name
    if (itemName) {
      where.items = {
        some: {
          dishware: {
            name: {
              contains: itemName,
              mode: "insensitive",
            },
          },
        },
      };
    }

    // Filter by borrow start date
    if (borrowStartDate) {
      where.pickupAt = {
        gte: new Date(borrowStartDate),
      };
    }

    // Filter by borrow end date
    if (borrowEndDate) {
      where.returnDueAt = {
        lte: new Date(borrowEndDate),
      };
    }

    // Filter by status
    const statusFilters: (typeof BorrowStatus)[keyof typeof BorrowStatus][] = [];
    if (currentBorrows) {
      statusFilters.push(BorrowStatus.active, BorrowStatus.approved);
    }
    if (pastBorrows) {
      statusFilters.push(BorrowStatus.completed);
    }

    if (statusFilters.length > 0) {
      where.status = {
        in: statusFilters,
      };
    }

    const borrows = await prisma.borrow.findMany({
      where,
      include: {
        user: true,
        items: { include: { dishware: true } },
      },
      orderBy: { createdAt: sortOrder },
      take: limit,
    });


    return NextResponse.json(borrows);
  } catch (error: unknown) {
    console.error("GET_BORROWS_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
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
      // 1. Find User by Clerk ID or Prisma ID
      let user = await tx.user.findUnique({ where: { clerkId } });
      
      // If not found by clerkId, try by Prisma ID
      if (!user) {
        user = await tx.user.findUnique({ where: { id: clerkId } });
      }
      
      if (!user) throw new Error(`User with ID ${clerkId} not found in DB.`);

      // 2. Validate Items - use same availability logic as search (date overlap + status)
      if (items && items.length > 0) {
        const newPickup = new Date(pickupAt);
        const newReturn = new Date(returnDueAt);

        for (const item of items) {
          const { dishwareId, qtyRequested } = item;

          const dish = await tx.dishware.findUnique({
            where: { id: dishwareId },
            select: { name: true, qtyTotal: true }
          });
          if (!dish) throw new Error(`Dishware ${dishwareId} not found.`);

          // Only count borrows that OVERLAP our dates AND are approved/active/returned
          const overlappingBookings = await tx.borrowItem.aggregate({
            _sum: { qtyRequested: true },
            where: {
              dishwareId,
              borrow: {
                status: { in: [BorrowStatus.approved, BorrowStatus.active, BorrowStatus.returned] },
                pickupAt: { lte: newReturn },
                returnDueAt: { gte: newPickup },
              },
            },
          });

          const bookedQty = overlappingBookings._sum.qtyRequested || 0;
          const available = dish.qtyTotal - bookedQty;

          if (available < qtyRequested) {
            throw new Error(`${dish.name} is fully booked. Available: ${available}`);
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
          status: "approved",
          items: {
            create: items?.map((i: { dishwareId: string; qtyRequested: number }) => ({
              dishwareId: i.dishwareId,
              qtyRequested: i.qtyRequested,
            })) || [],
          },
        },
      });
    });

    return NextResponse.json(result, { status: 201 });

  } catch (error: unknown) {
    console.error("POST_BORROW_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}