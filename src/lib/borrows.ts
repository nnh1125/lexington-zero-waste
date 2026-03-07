import { prisma } from "@/lib/prisma";
import { BorrowStatus } from "@/generated/prisma";

/**
 * Transitions approved borrows to active when pickupAt has passed.
 * Call this before fetching borrows to ensure status reflects the current date.
 */
export async function transitionApprovedBorrowsToActive(): Promise<number> {
  const now = new Date();
  const result = await prisma.borrow.updateMany({
    where: {
      status: BorrowStatus.approved,
      pickupAt: { lte: now },
    },
    data: { status: BorrowStatus.active },
  });
  return result.count;
}
