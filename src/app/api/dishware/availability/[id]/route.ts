import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { activeDishwareWhere } from "@/lib/dishware";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const startStr = searchParams.get("startDate");
    const endStr = searchParams.get("endDate");

    if (!startStr || !endStr) {
      return NextResponse.json(
        { error: "Date range (startDate and endDate) is required" },
        { status: 400 }
      );
    }

    const startDate = new Date(startStr);
    const endDate = new Date(endStr);

    // 1. Fetch the specific dishware item
    const item = await prisma.dishware.findFirst({
      where: { id, ...activeDishwareWhere },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Dishware item not found" },
        { status: 404 }
      );
    }

    // 2. Calculate dynamic availability for this specific item
    // Find all BorrowItems linked to Borrows that overlap the requested dates
    const overlappingBookings = await prisma.borrowItem.aggregate({
      _sum: { qtyRequested: true },
      where: {
        dishwareId: id,
        borrow: {
          // Only count confirmed reservations (including returned awaiting admin confirmation)
          status: { in: ['approved', 'active', 'returned'] },
          // Overlap Logic: (Pickup <= SearchEnd) AND (Return >= SearchStart)
          pickupAt: { lte: endDate },
          returnDueAt: { gte: startDate },
        },
      },
    });

    const bookedQty = overlappingBookings._sum.qtyRequested || 0;
    const qtyAvailableForDates = Math.max(0, item.qtyTotal - bookedQty);

    // 3. Return the full item data with availability calculations
    return NextResponse.json({
      ...item,
      // Static snapshot: Total minus what is physically gone right now
      currentStockLevel: item.qtyTotal - item.qtyBorrowed,
      // Dynamic availability: Total minus what is reserved for these specific dates
      qtyAvailableForDates,
      requestedRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
    });

  } catch (error: unknown) {
    console.error("DEBUG_LOG_SINGLE_ITEM:", error);
    return NextResponse.json(
      { 
        error: "Internal Error", 
        message: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
