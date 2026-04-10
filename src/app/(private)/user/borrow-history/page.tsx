import { unstable_noStore } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import checkIcon from "@/assets/check.svg";
import { transitionApprovedBorrowsToActive } from "@/lib/borrows";
import type { Borrow, BorrowItem, Dishware } from "@/generated/prisma";
import Link from "next/link";

type BorrowItemWithDishware = BorrowItem & { dishware: Dishware | null };
type BorrowWithItems = Borrow & { items: BorrowItemWithDishware[] };

import CancelBorrowButton, { type CancelBorrowButtonBorrow } from "@/components/CancelBorrowButton";

export default async function Page() {
  unstable_noStore();
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return <div>Unauthorized</div>;
  }

  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) {
    return <div>User not found</div>;
  }

  await transitionApprovedBorrowsToActive();

  const borrows = await prisma.borrow.findMany({
    where: { userId: user.id },
    include: {
      items: { include: { dishware: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // ✅ FIXED FILTER
  const currentBorrows = borrows.filter(
    (borrow) => borrow.status === "active" || borrow.status === "approved"
  );

  const pastBorrows = borrows.filter(
    (borrow) => borrow.status === "completed" || borrow.status === "returned"
  );

  return (
    <main className="min-h-screen min-w-screen p-8 bg-white flex flex-col pt-[50px] px-[100px] pb-[50px] gap-[30px]">

      {/* ================= CURRENT BORROWS ================= */}
      <h1 className="mb-3 text-[40px] font-display text-primary font-Rokkit font-medium text-center md:text-left">
        Currently Borrowed
      </h1>

      {currentBorrows.length === 0 ? (
        <p className="text-black text-center md:text-left">No active borrows</p>
      ) : (
        currentBorrows.map((borrow) => (
          <BorrowCard key={borrow.id} borrow={borrow} isCurrent={true} />
        ))
      )}

      <div className="w-full border-t border-gray-300 my-1" />

      {/* ================= PAST BORROWS ================= */}
      <h1 className="mb-3 text-[40px] font-display text-primary font-Rokkit font-medium text-center md:text-left">
        Previously Borrowed
      </h1>

      {pastBorrows.length === 0 ? (
        <p className="text-black text-center md:text-left">No previous borrows</p>
      ) : (
        pastBorrows.map((borrow) => (
          <BorrowCard key={borrow.id} borrow={borrow} isCurrent={false} />
        ))
      )}
    </main>
  );
}

/* ================= REUSABLE CARD ================= */

function BorrowCard({ borrow, isCurrent }: { borrow: BorrowWithItems; isCurrent: boolean }) {
  const now = new Date();
  const pickupDate = new Date(borrow.pickupAt);
  const returnDueDate = new Date(borrow.returnDueAt);

  // ✅ Overdue ONLY based on date
  const isOverdue = returnDueDate < now && isCurrent;

  // ✅ Checkmark ONLY based on status
  const showCheckmark = borrow.status === "active";

  return (
    <div
      className={`w-full text-black bg-white rounded-[20px] p-[20px] border mb-6 ${
        isOverdue ? "border-red-600" : "border-gray-300"
      }`}
      style={{ boxShadow: "0 0 4px 0 #CCCECF" }}
    >
      {/* ================= CURRENT BORROW LAYOUT ================= */}
      {isCurrent ? (
        <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6 gap-4">
          
          {/* LEFT SIDE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">
                Pick up after 12pm
              </p>
              <p className="text-2xl font-Rokkit font-semibold">
                {pickupDate.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}

                {showCheckmark && (
                  <img src={checkIcon.src} alt="" className="ml-2 w-6 h-6 inline-block" />
                )}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray font-sans mb-1">
                Return before 12pm
              </p>
              <p className="text-2xl font-sans font-semibold">
                {returnDueDate.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}

                {isOverdue && (
                  <span className="ml-3 text-red-600 text-sm font-sans font-bold">
                    Overdue
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* RIGHT SIDE BUTTON — STATUS ONLY */}
          <div className="ml-0 md:ml-6">
            {borrow.status === "active" && (
              <Link
                href={`/user/return/confirm/${borrow.id}`}
                className="inline-flex items-center justify-center text-white font-display h-[59px] w-full md:w-[263px] rounded-[50px] bg-[#037C57] text-2xl hover:bg-[#1E4A21] transition-colors"
                style={{
                  border: "2px solid #08455A",
                  boxShadow: "4px 4px 0 0 #08455A",
                }}
              >
                Mark Returned
              </Link>
            )}

          {borrow.status === "approved" && (
            <CancelBorrowButton borrow={borrow as CancelBorrowButtonBorrow} />
          )}
          </div>
        </div>
      ) : (
        /* ================= PAST BORROW ================= */
        <div className="mb-6">
          <p className="text-2xl font-sans font-semibold">
            {pickupDate.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          {borrow.returnedAt && (
            <div className="mt-3">
              <p className="text-sm font-sans">
                Returned{" "}
                {new Date(borrow.returnedAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ================= ITEMS ================= */}
      <div className="flex flex-col space-y-4 pb-5 pt-5 border-t">
        {borrow.items?.map((item: BorrowItemWithDishware) => (
          <div key={item.id} className="flex items-center gap-4">
            <img
              src={item.dishware?.primaryImageUrl || "/placeholder.png"}
              alt={item.dishware?.name || "Item"}
              className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
              style={{
                boxShadow: "0px 0px 4px 0px rgba(17, 21, 22, 0.25)",
              }}
            />
            <div>
                <Link
                    key={item.dishwareId}
                    href={`/user/borrow/items/${item.dishwareId}`}
                    className="font-sans font-semibold underline text-[23px] pb-2 w-fit"
                  >
                     {item.dishware?.name || "Item"} x {item.qtyRequested}
                </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
