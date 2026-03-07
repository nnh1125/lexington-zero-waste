import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {
  try {
    const { borrowId } = await params;
    const { status: nextStatus } = await req.json();

    // 1. Fetch current state
    const borrow = await prisma.borrow.findUnique({
      where: { id: borrowId },
      include: { items: true },
    });

    if (!borrow) {
      return NextResponse.json({ error: "Borrow not found" }, { status: 404 });
    }

    const prevStatus = borrow.status;

    // 2. Define Inventory Logic
    // We increment qtyBorrowed when moving TO these states from a non-borrowed state
    const isGainingItems = (s: string) => ["approved", "active"].includes(s);
    // We decrement qtyBorrowed when moving TO these states from a borrowed state
    const isReleasingItems = (s: string) => ["completed", "cancelled"].includes(s);

    const result = await prisma.$transaction(async (tx) => {
      // LOGIC: If we are LEAVING a "pending" state and entering "approved/active" -> Increment
      if (!isGainingItems(prevStatus) && isGainingItems(nextStatus)) {
        for (const item of borrow.items) {
          await tx.dishware.update({
            where: { id: item.dishwareId },
            data: { qtyBorrowed: { increment: item.qtyRequested } },
          });
        }
      }

      // LOGIC: If we are LEAVING an "approved/active" state and entering "completed/cancelled" -> Decrement
      if (isGainingItems(prevStatus) && isReleasingItems(nextStatus)) {
        for (const item of borrow.items) {
          await tx.dishware.update({
            where: { id: item.dishwareId },
            data: { qtyBorrowed: { decrement: item.qtyRequested } },
          });
        }
      }

      // 3. Update the Borrow record
      return await tx.borrow.update({
        where: { id: borrowId },
        data: { status: nextStatus.toLowerCase() },
      });
    });

    return NextResponse.json({ 
        success: true, 
        transition: `${prevStatus} -> ${nextStatus}`, 
        borrow: result 
    });

  } catch (error: unknown) {
    console.error("TRANSITION_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: "Internal Error", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}