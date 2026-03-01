import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { borrowId: string } }
) {
  try {
    // 1. Auth check
    const { userId: clerkIdFromAuth } = await auth();
    const body = await req.json();
    const { userId: bodyClerkId } = body;

    // Use Clerk ID from Auth, or fall back to body for testing
    const clerkId = clerkIdFromAuth || bodyClerkId;

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { borrowId } = params;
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
  } catch (error: any) {
    console.error("PATCH_BORROW_ERROR:", error.message);
    // If the ID is invalid or not found, Prisma throws a specific error
    if (error.code === 'P2025') {
        return NextResponse.json({ error: "Borrow ID not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}