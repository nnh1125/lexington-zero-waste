import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { has } from "lodash";

async function restockBorrowItems(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  items: Array<{ dishwareId: string; qtyRequested: number }>
) {
  for (const item of items) {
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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {
  try {
    const { borrowId } = await params;
    const { hasIssues, isClean, issuesDescription, cleaningDescription } = await req.json();

    console.log("POST /returns body:", { hasIssues, isClean, issuesDescription, cleaningDescription });

    const result = await prisma.$transaction(async (tx) => {
      // 1. Check if borrow exists
      const borrow = await tx.borrow.findUnique({
        where: { id: borrowId },
        include: { items: true }
      });

      if (!borrow) throw new Error("NOT_FOUND");

      // 2. Update the borrow
      return await tx.borrow.update({
        where: { id: borrowId },
        data: {
          status: "returned", // Ensure "returned" is in your prisma enum!
          // Only include these if they are in your schema.prisma:
          returnedAt: new Date(),
          returnHasIssues: hasIssues,
          returnIsClean: isClean,
          cleanNotes: issuesDescription,
          damagedNotes: cleaningDescription
        }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    // THIS LOGS THE REAL ERROR TO YOUR TERMINAL
    console.error("DETAILED_BACKEND_ERROR:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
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
    let clerkId = authResult.userId;

    // DEV FALLBACK: Allows testing via CURL if x-test-admin-id header is present
    if (!clerkId && process.env.NODE_ENV === "development") {
      clerkId = req.headers.get("x-test-admin-id");
    }

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { hasIssues, isClean, issuesDescription, cleaningDescription } = body;

    console.log("PATCH /returns body:", body);
    console.log( hasIssues, isClean, issuesDescription, cleaningDescription );

    const actingUser =
      (await prisma.user.findUnique({ where: { clerkId } })) ||
      (await prisma.user.findUnique({ where: { id: clerkId } }));

    if (!actingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (actingUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

      // Only allow confirming return when items are out (active) or already marked returned
      const validPrevStatuses = ["active", "returned", "borrowed"];
      if (!validPrevStatuses.includes(borrow.status.toLowerCase())) {
        throw new Error(`INVALID_STATUS: Current status is ${borrow.status}`);
      }

      await restockBorrowItems(tx, borrow.items);

      // 4. Update Borrow Record in Prisma
      const updatedBorrow = await tx.borrow.update({
        where: { id: borrowId },
        data: {
          status: "completed",
          returnHasIssues: hasIssues ?? borrow.returnHasIssues,
          returnIsClean: isClean ?? borrow.returnIsClean,
          cleanNotes: issuesDescription ?? borrow.cleanNotes,
          damagedNotes: cleaningDescription ?? borrow.damagedNotes
        },
      });

      if (updatedBorrow.status !== "completed") {
        throw new Error("STATUS_UPDATE_FAILED");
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

    if (msg === "STATUS_UPDATE_FAILED") {
      return NextResponse.json({ error: "Borrow status did not update" }, { status: 500 });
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
