import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BorrowStatus } from "@/generated/prisma";
import { auth } from "@clerk/nextjs/server";



export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {

  try {
    const { borrowId } = await params;
    const body = await req.json();
    const { hasIssues, isClean } = body;

    console.log("PARAM borrowId:", borrowId);
    console.log("BODY:", body);


    if (typeof hasIssues !== "boolean" || typeof isClean !== "boolean") {
      return NextResponse.json(
        { error: "hasIssues and isClean must be boolean values" },
        { status: 400 }
      );
    }

    const borrow = await prisma.borrow.findFirst({
      where: {
        id: borrowId,
      },
      include: { items: true }
    });

    console.log("Found Borrow", borrow);
    console.log("Borrow items", borrow?.status, borrow?.items);
    if (!borrow) {
      return NextResponse.json({ error: "Borrow not found" }, { status: 404 });
    }

    if (borrow.status !== BorrowStatus.active) {
      return NextResponse.json(
        { error: "Borrow must be active to return" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async tx => {

      const updatedBorrow = await tx.borrow.update({
        where: { id: borrowId },
        data: {
          status: "returned",
          returnedAt: new Date(),
          returnHasIssues: hasIssues,
          returnIsClean: isClean
        }
      });

      for (const item of borrow.items) {
        await tx.dishware.update({
          where: { id: item.dishwareId },
          data: {
            qtyBorrowed: {
              decrement: item.qtyRequested
            }
          }
        });
      }

      return updatedBorrow;
    });

    return NextResponse.json({
      borrowId: result.id,
      status: result.status,
      returnedAt: result.returnedAt,
      hasIssues: result.returnHasIssues,
      isClean: result.returnIsClean
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}





export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {
  try {
    const { borrowId } = await params;

    // 1. Authentication
    const authResult = await auth();
    let userId = authResult.userId;

    // DEV FALLBACK: Allows testing via CURL if x-test-admin-id header is present
    if (!userId && process.env.NODE_ENV === "development") {
      userId = req.headers.get("x-test-admin-id");
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { hasIssues, isClean } = body;

    // 2. Validate Request Body
    if (hasIssues === undefined || isClean === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: hasIssues and isClean" },
        { status: 400 }
      );
    }

    // 3. Database Transaction
    const result = await prisma.$transaction(async (tx) => {
      // Find the borrow and its items
      const borrow = await tx.borrow.findUnique({
        where: { id: borrowId },
        include: { items: true },
      });

      if (!borrow) {
        throw new Error("BORROW_NOT_FOUND");
      }

      // NOTE: Verify your schema status string (e.g., "BORROWED" vs "borrowed")
      // If you are confirming a return, it usually starts in "BORROWED" status
      if (borrow.status.toLowerCase() !== "borrowed" && borrow.status.toLowerCase() !== "returned") {
        throw new Error(`INVALID_STATUS: Current status is ${borrow.status}`);
      }

      // 4. Update Borrow Record
      const updatedBorrow = await tx.borrow.update({
        where: { id: borrowId },
        data: {
          status: "completed",
          // Uncomment these if they exist in your Prisma schema:
          // hasIssues: hasIssues,
          // isClean: isClean,
        },
      });

      // 5. Restock Inventory
      for (const item of borrow.items) {
        await tx.dishware.update({
          where: { id: item.dishwareId },
          data: {
            // Adjust 'qtyTotal' if your schema uses 'qtyAvailable' or 'quantity'
            qtyTotal: { increment: item.qtyRequested },
          },
        });
      }

      return updatedBorrow;
    });

    return NextResponse.json(result, { status: 200 });

  } catch (error: unknown) {
    console.error("RETURN_API_ERROR:", error);

    const msg = error instanceof Error ? error.message : String(error);
    if (msg === "BORROW_NOT_FOUND") {
      return NextResponse.json({ error: "Borrow record not found" }, { status: 404 });
    }
    
    if (msg.startsWith("INVALID_STATUS")) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Internal Server Error", details: msg },
      { status: 500 }
    );
  }
}