/* TODO: Write POST endpoint to update:
{
  "borrowId"
  "status"
  "returnedAt"
  "hasIssues"
  "isClean"
}

Also, update the QtyAvailible in the dishware items associated with the borrow

Endpoint parameters (request body): 
{
  "hasIssues": ____
  "isClean": ____
}
Both of these are bools
*/

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BorrowStatus } from "@/generated/prisma";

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

    // const userId = "GET_FROM_AUTH"; // TODO

    const borrow = await prisma.borrow.findFirst({
      where: {
        id: borrowId,
        // userId: userId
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
          status: "completed",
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
