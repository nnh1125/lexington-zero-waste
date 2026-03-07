import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { transitionApprovedBorrowsToActive } from "@/lib/borrows";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {
  try {
    await transitionApprovedBorrowsToActive();
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { borrowId } = await params;

    const borrow = await prisma.borrow.findFirst({
      where: {
        id: borrowId,
        ...(user.role !== "admin" && { userId: user.id }),
      },
      include: {
        user: true,
        items: { include: { dishware: true } },
      },
    });

    if (!borrow) {
      return NextResponse.json({ error: "Borrow not found" }, { status: 404 });
    }

    return NextResponse.json(borrow);
  } catch (error: unknown) {
    console.error("GET_BORROW_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ borrowId: string }> }
) {
  try {
    const { borrowId } = await params;

    // 1. Auth check
    const { userId: clerkIdFromAuth } = await auth();
    const body = await req.json();
    const { userId: bodyClerkId } = body;

    // Use Clerk ID from Auth, or fall back to body for testing
    const clerkId = clerkIdFromAuth || bodyClerkId;

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { status, notes, pickupAt, returnDueAt } = body;

    // 2. Update the record
    const updatedBorrow = await prisma.borrow.update({
      where: { id: borrowId },
      data: {
        ...(status && { status }),
        ...(notes && { notes }),
        ...(pickupAt && { pickupAt: new Date(pickupAt) }),
        ...(returnDueAt && { returnDueAt: new Date(returnDueAt) }),
      },
      include: {
        user: true,
        items: { include: { dishware: true } },
      },
    });

    return NextResponse.json(updatedBorrow);
  } catch (error: unknown) {
    console.error("PATCH_BORROW_ERROR:", error instanceof Error ? error.message : String(error));
    // If the ID is invalid or not found, Prisma throws a specific error
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
        return NextResponse.json({ error: "Borrow ID not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}