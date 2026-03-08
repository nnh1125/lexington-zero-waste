import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> } 
) {
  try {
    const { borrowId } = await params;

    // 1. Fetch the borrow with its items
    const currentBorrow = await prisma.borrow.findUnique({
      where: { id: borrowId },
      include: { items: true } // Need items to know which dishware to restore
    });

    if (!currentBorrow) {
      return NextResponse.json({ error: "Borrow record not found" }, { status: 404 });
    }

    // 2. Logic Check: Cannot cancel if status is already 'completed'
    // Note: If you want to allow cancelling an 'active' borrow, remove it from this list
    const illegalStatuses = ["completed", "cancelled"];
    
    if (illegalStatuses.includes(currentBorrow.status)) {
      return NextResponse.json(
        { 
          error: `Cannot cancel a borrow that is already ${currentBorrow.status.toUpperCase()}.`,
          currentStatus: currentBorrow.status 
        }, 
        { status: 400 }
      );
    }

    // 3. Transaction: Update Status AND Restore Inventory
    const result = await prisma.$transaction(async (tx) => {
      // A. Decrement qtyBorrowed for each item in the borrow
      // Safeguard: never let qtyBorrowed go below 0 (prevents negative from bugs)
      if (currentBorrow.status === "approved" || currentBorrow.status === "active") {
        for (const item of currentBorrow.items) {
          const dishware = await tx.dishware.findUnique({ where: { id: item.dishwareId } });
          if (dishware) {
            const newQtyBorrowed = Math.max(0, dishware.qtyBorrowed - item.qtyRequested);
            await tx.dishware.update({
              where: { id: item.dishwareId },
              data: { qtyBorrowed: newQtyBorrowed },
            });
          }
        }
      }

      // B. Update the borrow status to cancelled
      return await tx.borrow.update({
        where: { id: borrowId },
        data: { status: "cancelled" },
      });
    });

    return NextResponse.json({ 
      success: true, 
      message: "Borrow cancelled and inventory restored.",
      borrow: result 
    });

  } catch (error: unknown) {
    console.error("CANCEL_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}