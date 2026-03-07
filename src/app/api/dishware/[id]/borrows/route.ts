import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { BorrowStatus } from "@/generated/prisma";

/**
 * GET /api/dishware/:id/borrows
 * Returns borrows that include this dishware item.
 * Query: tab=current|past (optional)
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: dishwareId } = await params;
    const { searchParams } = new URL(req.url);
    const tab = searchParams.get("tab") || "current";

    const statusFilter: BorrowStatus[] =
      tab === "past"
        ? [BorrowStatus.completed, BorrowStatus.cancelled, BorrowStatus.returned]
        : [BorrowStatus.approved, BorrowStatus.active];

    const borrowItems = await prisma.borrowItem.findMany({
      where: {
        dishwareId,
        borrow: { status: { in: statusFilter } },
      },
      include: {
        borrow: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { borrow: { pickupAt: "desc" } },
    });

    const borrows = borrowItems.map((bi) => ({
      id: bi.borrow.id,
      borrowerName: bi.borrow.user.name,
      email: bi.borrow.user.email,
      phone: bi.borrow.user.phone,
      pickupAt: bi.borrow.pickupAt,
      returnDueAt: bi.borrow.returnDueAt,
      status: bi.borrow.status,
      notes: bi.borrow.notes,
      qtyBorrowed: bi.qtyRequested,
    }));

    return NextResponse.json(borrows);
  } catch (error) {
    console.error("Error fetching dishware borrows:", error);
    return NextResponse.json(
      { error: "Failed to fetch borrows" },
      { status: 500 }
    );
  }
}


