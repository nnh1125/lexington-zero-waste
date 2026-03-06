import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BorrowStatus } from "@/generated/prisma";

export async function GET(req: NextRequest) {
  try {
    console.log("HELLO");
    const { searchParams } = new URL(req.url);
    const startStr = searchParams.get("startDate");
    const endStr = searchParams.get("endDate");
    const category = searchParams.get("category");
    const q = searchParams.get("q");

    if (!startStr || !endStr) {
      return NextResponse.json({ error: "Dates required" }, { status: 400 });
    }

    const startDate = new Date(startStr);
    const endDate = new Date(endStr);

    // DEBUG STAGE 1: Pulling correct dishware first
    // We use a flexible filter to avoid "Unknown Argument" crashes
    const dishware = await prisma.dishware.findMany({
        where: {
            ...(category && { category }),
            ...(q && {
            OR: [
                { name: { contains: q, mode: "insensitive" } },
                { material: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { size: { contains: q, mode: "insensitive" } }, // Use 'size' instead of 'ounces'
            ],
            }),
        },
        orderBy: { createdAt: "desc" },
        });

    // DEBUG STAGE 2: Calculating dynamic availability
    const results = await Promise.all(
      dishware.map(async (item) => {
        // Find bookings in BorrowItem that link to Borrows within the date range
        const overlappingBookings = await prisma.borrowItem.aggregate({
          _sum: { qtyRequested: true },
          where: {
            dishwareId: item.id,
            borrow: {
              status: { in: [BorrowStatus.approved, BorrowStatus.active, BorrowStatus.returned] },
              // Overlap: (BookingStart <= SearchEnd) AND (BookingEnd >= SearchStart)
              pickupAt: { lte: endDate },
              returnDueAt: { gte: startDate },
            },
          },
        });

        const bookedQty = overlappingBookings._sum.qtyRequested || 0;
        
        return {
          id: item.id,
          name: item.name,
          material: item.material,
          size: item.size, // From your provided schema
          category: item.category,
          unit: item.unit ?? 1,
          qtyTotal: item.qtyTotal,
          qtyBorrowed: item.qtyBorrowed,
          // Static Requirement: Total - Current Borrowed
          totalAvailable: item.qtyTotal - item.qtyBorrowed,
          // Dynamic Requirement: Total - Booked for these dates
          qtyAvailableForDates: Math.max(0, item.qtyTotal - bookedQty),
          primaryImageUrl: item.primaryImageUrl,
          description: item.description,
          location: item.location,
          updatedAt: item.updatedAt,
        };
      })
    );

    return NextResponse.json(results);

  } catch (error: unknown) {
    // Detailed error logging for incremental debugging
    console.error("DEBUG_LOG:", error);
    return NextResponse.json(
      { 
        error: "Internal Error", 
        message: error instanceof Error ? error.message : String(error),
        hint: "If error mentions 'Unknown argument category', check your schema.prisma and run npx prisma generate" 
      },
      { status: 500 }
    );
  }
}