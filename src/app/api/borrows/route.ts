import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { BorrowStatus, DishwareStatus } from "@/generated/prisma";
import type { Prisma } from "@/generated/prisma";
import { transitionApprovedBorrowsToActive } from "@/lib/borrows";
import { sendEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  try {
    await transitionApprovedBorrowsToActive();
    const { userId: clerkId } = await auth();
    const { searchParams } = new URL(req.url);
    const bodyClerkId = searchParams.get("userId");
    const effectiveClerkId = clerkId || bodyClerkId;

    if (!effectiveClerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let user = clerkId ? await prisma.user.findUnique({ where: { clerkId } }) : null;
    if (!user) {
      user = await prisma.user.findUnique({ where: { id: effectiveClerkId } });
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const isAdmin = user.role === "admin";

    // --- PAGINATION PARAMETERS ---
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "10", 10));
    const skip = (page - 1) * limit;
    
    const borrowerName = searchParams.get("borrowerName");
    const itemName = searchParams.get("itemName");
    const borrowStartDate = searchParams.get("borrowStartDate");
    const borrowEndDate = searchParams.get("borrowEndDate");
    const currentBorrows = searchParams.get("currentBorrows") === "true";
    const pastBorrows = searchParams.get("pastBorrows") === "true";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
    const statusParam = searchParams.get("status");

    const where: Prisma.BorrowWhereInput = {};

    if (!isAdmin) {
      where.userId = user.id;
    }

    if (isAdmin && borrowerName) {
      where.user = { name: { contains: borrowerName, mode: "insensitive" } };
    }

    if (itemName) {
      where.items = { some: { dishware: { name: { contains: itemName, mode: "insensitive" } } } };
    }

    if (borrowStartDate) {
      where.pickupAt = { gte: new Date(borrowStartDate) };
    }

    if (borrowEndDate) {
      where.returnDueAt = { lte: new Date(borrowEndDate) };
    }

    const activeOnly = searchParams.get("activeOnly") === "true";
    const returnOnly = searchParams.get("returnOnly") === "true";
    const validStatuses: BorrowStatus[] = [
      BorrowStatus.approved,
      BorrowStatus.active,
      BorrowStatus.cancelled,
      BorrowStatus.returned,
      BorrowStatus.completed,
    ];
    const explicitStatus =
      statusParam && validStatuses.includes(statusParam as BorrowStatus)
        ? (statusParam as BorrowStatus)
        : null;

    const statusFilters: BorrowStatus[] = [];
    if (explicitStatus) {
      statusFilters.push(explicitStatus);
    } else if (returnOnly) {
      // Only active - items user has picked up and can return
      statusFilters.push(BorrowStatus.active);
    } else if (activeOnly) {
      // Only active/approved - excludes returned and completed (for user home "current borrows")
      statusFilters.push(BorrowStatus.active, BorrowStatus.approved);
    } else if (currentBorrows) {
      statusFilters.push(BorrowStatus.active, BorrowStatus.approved, BorrowStatus.returned);
    }
    if (pastBorrows) {
      statusFilters.push(BorrowStatus.completed);
    }

    if (statusFilters.length > 0) {
      where.status = {
        in: statusFilters,
      };
    } else {
      // Default: exclude cancelled borrows
      where.status = {
        not: "cancelled",
      };
    }

    // --- EXECUTE QUERIES ---
    // We run the count and the data fetch in parallel for better performance
    const [totalCount, borrows] = await Promise.all([
      prisma.borrow.count({ where }),
      prisma.borrow.findMany({
        where,
        include: {
          user: true,
          items: { include: { dishware: true } },
        },
        orderBy: { createdAt: sortOrder },
        take: limit, // How many to show
        skip: skip,  // Which index to start at
      }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    // Return as an object so the frontend can see totalPages
    return NextResponse.json({
      borrows,
      totalPages,
      totalCount
    });

  } catch (error: unknown) {
    console.error("GET_BORROWS_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkIdFromAuth } = await auth();
    const body = await req.json();
    const { userId: bodyClerkId, notes, pickupAt, returnDueAt, items } = body;

    // Use Clerk ID from Auth, or fall back to body for CURL testing
    const clerkId = clerkIdFromAuth || bodyClerkId;

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized: No Clerk ID found" }, { status: 401 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Find User by Clerk ID or Prisma ID
      let user = await tx.user.findUnique({ where: { clerkId } });
      
      // If not found by clerkId, try by Prisma ID
      if (!user) {
        user = await tx.user.findUnique({ where: { id: clerkId } });
      }
      
      if (!user) throw new Error(`User with ID ${clerkId} not found in DB.`);

      // 2. Validate Items - use same availability logic as search (date overlap + status)
      if (items && items.length > 0) {
        const newPickup = new Date(pickupAt);
        const newReturn = new Date(returnDueAt);

        for (const item of items) {
          const { dishwareId, qtyRequested } = item;

          const dish = await tx.dishware.findFirst({
            where: { id: dishwareId, status: DishwareStatus.active },
            select: { name: true, qtyTotal: true },
          });
          if (!dish) throw new Error(`Dishware ${dishwareId} not found.`);

          // Only count borrows that OVERLAP our dates AND are approved/active/returned
          const overlappingBookings = await tx.borrowItem.aggregate({
            _sum: { qtyRequested: true },
            where: {
              dishwareId,
              borrow: {
                status: { in: [BorrowStatus.approved, BorrowStatus.active, BorrowStatus.returned] },
                pickupAt: { lte: newReturn },
                returnDueAt: { gte: newPickup },
              },
            },
          });

          const bookedQty = overlappingBookings._sum.qtyRequested || 0;
          const available = dish.qtyTotal - bookedQty;

          if (available < qtyRequested) {
            throw new Error(`${dish.name} is fully booked. Available: ${available}`);
          }
        }
      }

      // 3. Create the Borrow
      const borrow = await prisma.$transaction(async (tx) => {
        const createdBorrow = await tx.borrow.create({
          data: {
            userId: user.id,
            notes,
            pickupAt: new Date(pickupAt),
            returnDueAt: new Date(returnDueAt),
            status: "approved",
            items: {
              create:
                items?.map((i: { dishwareId: string; qtyRequested: number }) => ({
                  dishwareId: i.dishwareId,
                  qtyRequested: i.qtyRequested,
                })) || [],
            },
          },
          include: {
            user: true,
            items: {
              include: {
                dishware: true,
              },
            },
          },
        });

        return createdBorrow;
      });

    // send email AFTER transaction succeeds
    await sendEmail({
      to: borrow.user.email,
      subject: "Your LexShareWare reservation is confirmed",
      html: `
        <h2>Reservation Confirmed</h2>
        <p>Your pickup date is ${borrow.pickupAt.toLocaleDateString("en-US")}.</p>
        <p>Your return date is ${borrow.returnDueAt.toLocaleDateString("en-US")}.</p>
        <p>Here are the items in your borrow:</p>
        <ul>
          ${borrow.items.map((item) => `<li>${item.dishware.name} - ${item.qtyRequested}</li>`).join('')}
        </ul>
        <p>
        A LexShareWare volunteer will reach out to you shortly to coordinate the exact pick-up and drop-off times. 
        Please keep an eye out for their email, and be sure to check your junk or spam folder if you don’t see it in your inbox. <br><br>
        Thank you for using LexShareWare. LexShareWare items are a community resource. Please use them respectfully: <br><br>
        Remember to wash all items and bins after use. Dishes and utensils can go in the dishwasher. Cloth items should be machine washed and dried. All other items should be hand-washed. <br><br>
        Review your borrow, and “return” the items on the website before taking them to the drop-off location. The LexShareWare volunteer will complete the return when the items are dropped off. <br><br>
        Questions? Email a volunteer at <a href="mailto:admin@lexshareware.org">admin@lexshareware.org</a>.
        </p>
      `,
    });

    await sendEmail({
      to: "lexshareware123@gmail.com",
      subject: `${borrow.user.name} created a new borrow`,
      html: `
        <p>The following borrow has been approved. 
        Please email the borrower to arrange pickup and dropoff on the requested dates. 
        Remember to email Sallye Bleiberg to coordinate access to the LexShareWare closet at Brookhaven 
        for items at that location: <a href="mailto:sallyebleiberg4@gmail.com">sallyebleiberg4@gmail.com</a></p>

        <h2>Reservation Confirmed</h2>

        <p>Borrower Name: ${borrow.user.name}</p>
        <p>Borrower Email: ${borrow.user.name}</p> 

        <p>Pickup Date: ${borrow.pickupAt.toLocaleDateString("en-US")}.</p>
        <p>Return Date: ${borrow.returnDueAt.toLocaleDateString("en-US")}.</p>

        <p>Items in Borrow: </p>
        <ul>
          ${borrow.items.map((item) => `<li>${item.dishware.name} - ${item.qtyRequested}</li>`).join('')}
        </ul>
      `,
    });

    return borrow;


    });

    return NextResponse.json(result, { status: 201 });

  } catch (error: unknown) {
    console.error("POST_BORROW_ERROR:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
